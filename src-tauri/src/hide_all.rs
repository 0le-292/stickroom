//! "Hide all" in the tray menu hides every note at once, for screen sharing, and
//! brings the same ones back when pressed again. Notes that were hidden or closed one by
//! one before stay that way.

use std::sync::Mutex;

use tauri::{AppHandle, Manager, WebviewWindow};

const LIST: &str = "notes-list";

/// Labels of the windows hidden by Hide all, in the order they were hidden.
#[derive(Default)]
pub struct HiddenAll(Mutex<Vec<String>>);

impl HiddenAll {
    fn add(&self, label: &str) {
        if let Ok(mut v) = self.0.lock() {
            if !v.iter().any(|l| l == label) {
                v.push(label.to_string());
            }
        }
    }

    /// The window is shown (or gone) some other way, so Hide all lets go of it.
    pub fn remove(&self, label: &str) {
        if let Ok(mut v) = self.0.lock() {
            v.retain(|l| l != label);
        }
    }

    pub fn contains(&self, label: &str) -> bool {
        self.0.lock().is_ok_and(|v| v.iter().any(|l| l == label))
    }

    pub fn any(&self) -> bool {
        self.0.lock().is_ok_and(|v| !v.is_empty())
    }

    fn take(&self) -> Vec<String> {
        self.0.lock().map(|mut v| std::mem::take(&mut *v)).unwrap_or_default()
    }
}

fn on_screen(window: &WebviewWindow) -> bool {
    window.is_visible().unwrap_or(false) && !window.is_minimized().unwrap_or(false)
}

/// Hide all: anything on screen gets hidden, otherwise the hidden ones come back.
pub fn toggle(app: &AppHandle) {
    let state = app.state::<HiddenAll>();
    let shown: Vec<_> = app
        .webview_windows()
        .into_iter()
        .filter(|(label, w)| (label == LIST || label.starts_with("note-")) && on_screen(w))
        .collect();
    if shown.is_empty() {
        bring_back(app);
        return;
    }
    for (label, window) in shown {
        state.add(&label);
        let _ = window.hide();
    }
}

/// Bring back what Hide all hid. The user keeps typing where they were.
pub fn bring_back(app: &AppHandle) {
    let labels = app.state::<HiddenAll>().take();
    if labels.is_empty() {
        return;
    }
    #[cfg(windows)]
    let front = unsafe { windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow() };
    for window in labels.iter().filter_map(|l| app.get_webview_window(l)) {
        crate::window::show(&window, false);
    }
    // Windows gives the keyboard to a window that is shown; hand it back.
    #[cfg(windows)]
    unsafe {
        let _ = windows::Win32::UI::WindowsAndMessaging::SetForegroundWindow(front);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn remembers_only_what_hide_all_hid() {
        let h = HiddenAll::default();
        assert!(!h.any());
        h.add("note-a");
        h.add("note-b");
        h.add("note-a");
        h.remove("note-b"); // opened from the list meanwhile
        assert!(h.contains("note-a") && !h.contains("note-b"));
        assert_eq!(h.take(), ["note-a"]);
        assert!(!h.any());
    }
}
