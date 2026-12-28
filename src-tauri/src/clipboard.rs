//! Copying from a note. Other apps get the pictures themselves (never their file names):
//! rich text and a web version with the pictures inside, or the picture files when only
//! pictures were copied. Stickroom remembers the exact note text so pasting into another
//! note keeps checkboxes, highlight colours and pictures.

use std::path::{Path, PathBuf};
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager, State};

use crate::storage::{image_name, NotesStorage};

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Copied {
    /// What other apps see as plain text.
    pub plain: String,
    /// The note text itself.
    pub note: String,
}

/// The last copy made in Stickroom and the clipboard's change counter right after it.
#[derive(Default)]
pub struct LastCopy(Mutex<Option<(Copied, i64)>>);

/// Put a copied selection on the clipboard. `html` refers to pictures as
/// `src="images/<file>"`; they are filled in here.
#[tauri::command]
pub async fn copy_note(app: AppHandle, plain: String, html: String, note: String, images: Vec<String>) -> Result<(), String> {
    let dir = app.state::<NotesStorage>().images_dir();
    let files: Vec<PathBuf> = images
        .iter()
        .filter_map(|p| image_name(p).map(|n| dir.join(n)))
        .filter(|p| p.is_file())
        .collect();
    let only_pictures = plain.trim().is_empty() && !files.is_empty();
    let web = fill_pictures(&html, |p| app.state::<NotesStorage>().image_data_url(p).ok());
    let count = if only_pictures {
        let named = name_pictures(&files)?;
        on_main(&app, move || platform::put_pictures(&named, &web))??
    } else {
        let local = fill_pictures(&html, |p| {
            image_name(p).and_then(|n| tauri::Url::from_file_path(dir.join(n)).ok()).map(String::from)
        });
        let text = plain.clone();
        on_main(&app, move || platform::put_rich(&text, &web, &local))??
    };
    if let Ok(mut last) = app.state::<LastCopy>().0.lock() {
        *last = Some((Copied { plain, note }, count));
    }
    Ok(())
}

/// The last copy made in Stickroom, if it is still what's on the clipboard.
#[tauri::command]
pub async fn last_copy(last: State<'_, LastCopy>) -> Result<Option<Copied>, String> {
    let last = last.0.lock().map_err(|e| e.to_string())?;
    Ok(last.as_ref().filter(|(_, n)| *n == platform::change_count()).map(|(c, _)| c.clone()))
}

/// Replace every `src="images/…"` with what `get` gives; pictures that can't be read are
/// left out, so a file name never ends up in another app.
fn fill_pictures(html: &str, get: impl Fn(&str) -> Option<String>) -> String {
    const START: &str = "<img src=\"";
    let mut out = String::with_capacity(html.len());
    let mut rest = html;
    while let Some(at) = rest.find(START) {
        let src_at = at + START.len();
        let (Some(src_len), Some(tag_len)) = (rest[src_at..].find('"'), rest[at..].find('>')) else { break };
        let src = &rest[src_at..src_at + src_len];
        out.push_str(&rest[..at]);
        if image_name(src).is_none() {
            out.push_str(&rest[at..at + tag_len + 1]); // a web picture: leave as it is
        } else if let Some(url) = get(src) {
            out.push_str(START);
            out.push_str(&url);
            out.push_str(&rest[src_at + src_len..at + tag_len + 1]);
        }
        rest = &rest[at + tag_len + 1..];
    }
    out.push_str(rest);
    out
}

/// Copies with friendly names ("Picture 1.png"), because the app they are pasted into
/// may show the file name.
fn name_pictures(files: &[PathBuf]) -> Result<Vec<PathBuf>, String> {
    let dir = std::env::temp_dir().join(format!("stickroom-clipboard-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for (i, f) in files.iter().enumerate() {
        let ext = f.extension().and_then(|e| e.to_str()).unwrap_or("png");
        let to = dir.join(format!("Picture {}.{}", i + 1, ext));
        std::fs::copy(f, &to).map_err(|e| e.to_string())?;
        out.push(to);
    }
    Ok(out)
}

/// The clipboard belongs to the main thread on macOS.
fn on_main<T: Send + 'static>(app: &AppHandle, f: impl FnOnce() -> T + Send + 'static) -> Result<T, String> {
    let (tx, rx) = std::sync::mpsc::channel();
    app.run_on_main_thread(move || {
        let _ = tx.send(f());
    })
    .map_err(|e| e.to_string())?;
    rx.recv().map_err(|e| e.to_string())
}

mod platform {
    use super::*;

    #[cfg(windows)]
    pub fn change_count() -> i64 {
        unsafe { windows::Win32::System::DataExchange::GetClipboardSequenceNumber() as i64 }
    }
    #[cfg(not(windows))]
    pub fn change_count() -> i64 {
        0
    }

    pub fn put_rich(plain: &str, web: &str, _local: &str) -> Result<i64, String> {
        let mut board = arboard::Clipboard::new().map_err(|e| e.to_string())?;
        board.set().html(web, Some(plain)).map_err(|e| e.to_string())?;
        Ok(change_count())
    }

    pub fn put_pictures(files: &[PathBuf], _web: &str) -> Result<i64, String> {
        let mut board = arboard::Clipboard::new().map_err(|e| e.to_string())?;
        board.set().file_list(files).map_err(|e| e.to_string())?;
        Ok(change_count())
    }
}

/// Leftover "Picture 1.png" copies from earlier runs.
pub fn tidy() {
    let Ok(entries) = std::fs::read_dir(std::env::temp_dir()) else { return };
    for e in entries.flatten() {
        let old = e.metadata().and_then(|m| m.modified()).ok().and_then(|t| t.elapsed().ok());
        if e.file_name().to_string_lossy().starts_with("stickroom-clipboard-") && old.is_some_and(|a| a.as_secs() > 86_400) {
            let _ = std::fs::remove_dir_all(Path::new(&e.path()));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn picture_names_never_leave_the_app() {
        let html = r#"<p>a</p><img src="images/1f2e.png" alt="Image"> <img src="images/gone.png" alt="Image"><img src="https://x.y/z.png" alt="web">"#;
        let out = fill_pictures(html, |p| (p == "images/1f2e.png").then(|| "data:image/png;base64,AA".to_string()));
        assert_eq!(out, r#"<p>a</p><img src="data:image/png;base64,AA" alt="Image"> <img src="https://x.y/z.png" alt="web">"#);
    }
}
