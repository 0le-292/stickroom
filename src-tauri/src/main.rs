// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(all(windows, feature = "docked-probe"))]
    return stickroom_lib::docked_probe::run();
    #[cfg(not(all(windows, feature = "docked-probe")))]
    stickroom_lib::run()
}
