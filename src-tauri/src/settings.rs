use crate::storage::{data_dir, read_json_with_backup, write_atomic};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::Mutex;

/// Persisted app settings. Stored next to notes.json.
#[derive(Serialize, Deserialize, Clone, Debug, Default)]
pub struct Settings {
    /// Start Stickroom when the user signs in to Windows. Off until the user turns it on.
    #[serde(default)]
    pub auto_start: bool,
}

pub struct SettingsStore {
    pub data: Mutex<Settings>,
    pub file_path: PathBuf,
}

impl SettingsStore {
    pub fn new() -> Self {
        let file_path = data_dir().join("settings.json");
        let data = read_json_with_backup(&file_path);
        Self {
            data: Mutex::new(data),
            file_path,
        }
    }

    fn save(&self) -> Result<(), String> {
        let json = {
            let data = self.data.lock().map_err(|e| e.to_string())?;
            serde_json::to_string_pretty(&*data).map_err(|e| e.to_string())?
        };
        write_atomic(&self.file_path, json.as_bytes()).map_err(|e| e.to_string())
    }

    pub fn snapshot(&self) -> Result<Settings, String> {
        self.data.lock().map(|d| d.clone()).map_err(|e| e.to_string())
    }

    pub fn auto_start(&self) -> bool {
        self.data.lock().map(|d| d.auto_start).unwrap_or(false)
    }

    pub fn set_auto_start(&self, enabled: bool) -> Result<(), String> {
        {
            let mut data = self.data.lock().map_err(|e| e.to_string())?;
            data.auto_start = enabled;
        }
        self.save()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_new_install_does_not_start_with_windows() {
        assert!(!Settings::default().auto_start);
        assert!(!serde_json::from_str::<Settings>("{}").unwrap().auto_start);
    }
}
