//! Technical trial for the sidebar mode "Docked" (docs/specs/stufe-1.md, section 7). Only built
//! with `--features docked-probe` and run on GitHub's Windows machines by docked-probe.yml.
//!
//! It asks Windows itself how much of the screen is left for other windows, and also looks at a
//! real maximized window. `--hold` keeps the sidebar docked so that the workflow can kill it.

use crate::docked::{AppBarManager, Edge};
use std::sync::mpsc;
use std::time::Duration;
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use windows::Win32::Foundation::RECT;
use windows::Win32::UI::WindowsAndMessaging::{
    SystemParametersInfoW, SPI_GETWORKAREA, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS,
};

const WIDTH: u32 = 360;
const NARROW: u32 = 280;

fn work_area() -> RECT {
    let mut rect = RECT::default();
    let target = Some(&mut rect as *mut RECT as *mut _);
    unsafe { SystemParametersInfoW(SPI_GETWORKAREA, 0, target, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0)) }
        .expect("SPI_GETWORKAREA");
    rect
}

/// Run on the thread that owns the windows and wait for the answer.
fn on_main<T: Send + 'static>(app: &AppHandle, f: impl FnOnce(&AppHandle) -> T + Send + 'static) -> T {
    let (tx, rx) = mpsc::channel();
    let handle = app.clone();
    app.run_on_main_thread(move || tx.send(f(&handle)).expect("send")).expect("main thread");
    rx.recv().expect("answer")
}

fn settle() {
    std::thread::sleep(Duration::from_millis(1500));
}

struct Report {
    failed: bool,
}

impl Report {
    fn check(&mut self, what: &str, ok: bool, detail: String) {
        self.failed |= !ok;
        println!("PROBE {} {what}: {detail}", if ok { "OK  " } else { "FAIL" });
    }
}

fn sidebar(app: &AppHandle) -> WebviewWindow {
    app.get_webview_window("sidebar").expect("sidebar window")
}

fn steps(app: &AppHandle) -> bool {
    let mut report = Report { failed: false };
    settle();
    let scale = sidebar(app).scale_factor().expect("scale");
    let px = |logical: u32| (logical as f64 * scale).round() as i32;
    let other_width = || {
        let other = app.get_webview_window("other").expect("other window");
        other.inner_size().expect("size").width as i32
    };

    let before = work_area();
    let full = before.right - before.left;
    report.check("start", other_width() == full, format!("work area {before:?}, maximized window {} px, scale {scale}", other_width()));

    let registered = on_main(app, |app| app.state::<AppBarManager>().register(&sidebar(app)).map(|s| s.registered));
    settle();
    let docked = work_area();
    report.check("docked right", registered == Ok(true) && docked.right == before.right - px(WIDTH) && docked.left == before.left,
        format!("{registered:?}, work area {docked:?}"));
    report.check("maximized window makes room", other_width() == full - px(WIDTH), format!("{} px of {full}", other_width()));

    let position = sidebar(app).outer_position().expect("position");
    let size = sidebar(app).outer_size().expect("size");
    report.check("sidebar fills the edge",
        position.x == before.right - px(WIDTH) && position.y == before.top && size.height as i32 == before.bottom - before.top,
        format!("at {},{} size {}x{}", position.x, position.y, size.width, size.height));

    let narrow = on_main(app, |app| app.state::<AppBarManager>().set_width(NARROW).map(|s| s.width));
    settle();
    report.check("narrower", work_area().right == before.right - px(NARROW), format!("{narrow:?}, work area {:?}", work_area()));

    let left = on_main(app, |app| app.state::<AppBarManager>().set_edge(Edge::Left).map(|s| s.edge));
    settle();
    let area = work_area();
    report.check("docked left", area.left == before.left + px(NARROW) && area.right == before.right, format!("{left:?}, work area {area:?}"));

    on_main(app, |app| app.state::<AppBarManager>().unregister());
    settle();
    report.check("collapsed gives the space back", work_area() == before && other_width() == full, format!("work area {:?}", work_area()));

    let again = on_main(app, |app| app.state::<AppBarManager>().register(&sidebar(app)).map(|s| s.registered));
    settle();
    report.check("docks again", again == Ok(true) && work_area() != before, format!("{again:?}, work area {:?}", work_area()));
    report.failed
}

pub fn run() {
    let hold = std::env::args().any(|a| a == "--hold");
    tauri::Builder::default()
        .manage(AppBarManager::new())
        .setup(move |app| {
            let blank = || WebviewUrl::External("about:blank".parse().expect("url"));
            WebviewWindowBuilder::new(app, "other", blank()).title("Other window").maximized(true).build()?;
            WebviewWindowBuilder::new(app, "sidebar", blank()).title("Sidebar").decorations(false).shadow(false)
                .skip_taskbar(true).inner_size(WIDTH as f64, 600.0).build()?;
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                if hold {
                    settle();
                    let state = on_main(&handle, |app| app.state::<AppBarManager>().register(&sidebar(app)).map(|s| s.registered));
                    println!("PROBE hold {state:?}");
                    return;
                }
                let failed = steps(&handle);
                on_main(&handle, |app| app.state::<AppBarManager>().unregister());
                handle.exit(i32::from(failed));
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("probe");
}
