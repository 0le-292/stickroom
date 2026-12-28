use crate::settings::{Settings, SettingsStore};
use crate::storage::{Note, NotesStorage};
use crate::window::{create_notes_list_window, note_label, show_note, spawn_new_note};
use tauri::{AppHandle, Emitter, Manager, State};

/// Full app settings for the frontend.
#[tauri::command]
pub fn get_settings(settings: State<'_, SettingsStore>) -> Result<Settings, String> {
    settings.snapshot()
}

/// Create a note (optionally from a template) where the mouse is and open it.
#[tauri::command]
pub async fn create_note(app: AppHandle, content: Option<String>) -> Result<Note, String> {
    spawn_new_note(&app, content)
}

/// Save edits from a note window. Memory only; the background writer persists it, so
/// typing never waits on the disk.
#[tauri::command]
pub async fn update_note(storage: State<'_, NotesStorage>, note: Note) -> Result<Note, String> {
    storage.update_note(note)
}

#[tauri::command]
pub async fn delete_note(
    app: AppHandle,
    storage: State<'_, NotesStorage>,
    id: String,
) -> Result<(), String> {
    app.state::<crate::hide_all::HiddenAll>().remove(&note_label(&id));
    if let Some(window) = app.get_webview_window(&note_label(&id)) {
        let _ = window.close();
    }
    storage.delete_note(&id)
}

/// Undo in the notes list: bring a just-deleted note back, open again if it was open.
#[tauri::command]
pub async fn restore_note(app: AppHandle, storage: State<'_, NotesStorage>, id: String) -> Result<(), String> {
    let note = storage.restore_note(&id)?;
    if note.is_visible {
        show_note(&app, &id, false)?;
    }
    Ok(())
}

/// Save an image pasted into a note. The image bytes arrive as the raw request body
/// and the file extension in the `x-ext` header. Returns `images/<file>`.
#[tauri::command]
pub fn save_image(storage: State<'_, NotesStorage>, request: tauri::ipc::Request<'_>) -> Result<String, String> {
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("Expected image bytes".to_string());
    };
    let ext = request
        .headers()
        .get("x-ext")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("png");
    storage.save_image(bytes, ext)
}

/// A pasted picture as a data: URL (for copying with pictures).
#[tauri::command]
pub async fn read_image(storage: State<'_, NotesStorage>, path: String) -> Result<String, String> {
    storage.image_data_url(&path)
}

/// Replace a note's text from outside its window (renaming it from the notes list) and
/// tell the open window, if any, to show the new text.
#[tauri::command]
pub async fn set_note_content(app: AppHandle, storage: State<'_, NotesStorage>, id: String, content: String) -> Result<(), String> {
    let mut note = storage.get_note(&id)?.ok_or("Note not found")?;
    note.content = content.clone();
    storage.update_note(note)?;
    let _ = app.emit_to(note_label(&id).as_str(), "note-content-changed", content);
    Ok(())
}

/// The folder notes (and their `images/`) live in, so the editor can show images.
#[tauri::command]
pub fn get_data_dir(storage: State<'_, NotesStorage>) -> Result<String, String> {
    storage
        .file_path
        .parent()
        .map(|p| p.to_string_lossy().to_string())
        .ok_or_else(|| "No data folder".to_string())
}

#[tauri::command]
pub async fn open_note(app: AppHandle, id: String) -> Result<(), String> {
    show_note(&app, &id, true)
}

#[tauri::command]
pub async fn open_notes_list(app: AppHandle) -> Result<(), String> {
    create_notes_list_window(&app)
}

#[tauri::command]
pub async fn get_all_notes(storage: State<'_, NotesStorage>) -> Result<Vec<Note>, String> {
    storage.get_all_notes()
}

#[tauri::command]
pub async fn get_note(storage: State<'_, NotesStorage>, id: String) -> Result<Option<Note>, String> {
    storage.get_note(&id)
}

/// Close a note window (it stays in the list and can be reopened).
#[tauri::command]
pub async fn close_note(app: AppHandle, storage: State<'_, NotesStorage>, id: String) -> Result<(), String> {
    storage.update_note_with(&id, false, |n| n.is_visible = false)?;
    if let Some(window) = app.get_webview_window(&note_label(&id)) {
        let _ = window.close();
    }
    Ok(())
}

/// Keep a note above other windows, or let it sit behind them like a normal window.
#[tauri::command]
pub async fn set_note_on_top(
    app: AppHandle,
    storage: State<'_, NotesStorage>,
    id: String,
    on_top: bool,
) -> Result<(), String> {
    if let Some(window) = app.get_webview_window(&note_label(&id)) {
        window.set_always_on_top(on_top).map_err(|e| e.to_string())?;
    }
    storage.update_note_with(&id, false, |n| n.always_on_top = on_top)?;
    Ok(())
}

/// The note has painted: show its window (window.rs builds it hidden).
#[tauri::command]
pub async fn reveal_note(app: AppHandle, id: String, focus: bool) {
    crate::window::reveal(&app, &id, focus);
}

#[tauri::command]
pub async fn show_all_notes(app: AppHandle) -> Result<(), String> {
    crate::window::show_all_notes(&app)
}
