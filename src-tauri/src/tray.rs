use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager,
};
use tauri_plugin_autostart::ManagerExt;

use crate::settings::SettingsStore;
use crate::window::{create_notes_list_window, spawn_new_note};

/// The icon next to the clock. A left click opens the list, a right click this menu.
pub fn setup_tray(app: &AppHandle) -> Result<(), String> {
    build(app).map_err(|e| e.to_string())
}

fn build(app: &AppHandle) -> tauri::Result<()> {
    let item = |id: &str, text: &str| MenuItem::with_id(app, id, text, true, None::<&str>);
    let start = app.state::<SettingsStore>().auto_start();
    let auto_start = CheckMenuItem::with_id(app, "auto_start", "Start with Windows", true, start, None::<&str>)?;
    let menu = Menu::with_items(
        app,
        &[
            &item("new_note", "New sticky")?,
            &item("notes_list", "All stickies")?,
            &item("hide_all", "Hide or show all")?,
            &PredefinedMenuItem::separator(app)?,
            &auto_start,
            &item("quit", "Quit")?,
        ],
    )?;

    let mut tray = TrayIconBuilder::with_id("main-tray")
        .tooltip("Stickroom")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(move |app, event| {
            let result = match event.id.as_ref() {
                "new_note" => spawn_new_note(app, None).map(|_| ()),
                "notes_list" => create_notes_list_window(app),
                "hide_all" => {
                    crate::hide_all::toggle(app);
                    Ok(())
                }
                "auto_start" => toggle_auto_start(app, &auto_start),
                "quit" => {
                    app.exit(0);
                    Ok(())
                }
                _ => Ok(()),
            };
            if let Err(e) = result {
                eprintln!("[Stickroom] Tray menu: {e}");
            }
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                left_click(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}

/// Bring back what Hide all hid; with nothing hidden, open the list.
fn left_click(app: &AppHandle) {
    if app.state::<crate::hide_all::HiddenAll>().any() {
        crate::hide_all::bring_back(app);
    } else if let Err(e) = create_notes_list_window(app) {
        eprintln!("[Stickroom] Could not open the list: {e}");
    }
}

fn toggle_auto_start(app: &AppHandle, item: &CheckMenuItem<tauri::Wry>) -> Result<(), String> {
    let settings = app.state::<SettingsStore>();
    let next = !settings.auto_start();
    let manager = app.autolaunch();
    let result = if next { manager.enable() } else { manager.disable() }.map_err(|e| e.to_string());
    if result.is_ok() {
        settings.set_auto_start(next)?;
    }
    // Windows ticks the item by itself on a click; show what is really set.
    item.set_checked(settings.auto_start()).map_err(|e| e.to_string())?;
    result
}
