//! The command line's JPEG modes: Komla strong without a flag, --strong, --fast and --maximum,
//! each restoring the original file byte for byte.
use komla::jpeg::{MODE_FAST, MODE_JPEG, MODE_STRONG};
use std::path::PathBuf;
use std::process::{Command, Output};

fn komla(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_komla")).args(args).output().expect("run komla")
}

#[test]
fn jpeg_default_mode_is_strong() {
    let src = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../codec/tests/data/tiny_420.jpg");
    let original = std::fs::read(&src).unwrap();
    let dir = std::env::temp_dir().join(format!("komla-cli-modes-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let (src, packed, restored) = (src.to_str().unwrap(), dir.join("x.komla"), dir.join("x.jpg"));
    let (packed, restored) = (packed.to_str().unwrap(), restored.to_str().unwrap());
    for (flags, mode, model) in [(&[][..], MODE_STRONG, "Komla strong"), (&["--strong"], MODE_STRONG, "Komla strong"), (&["--fast"], MODE_FAST, "Komla fast"), (&["--maximum"], MODE_JPEG, "Komla maximum")] {
        let out = komla(&[&["compress"], flags, &[src, "-o", packed]].concat());
        assert!(out.status.success(), "{flags:?}: {}", String::from_utf8_lossy(&out.stderr));
        assert!(String::from_utf8_lossy(&out.stdout).contains(model), "{flags:?}: {}", String::from_utf8_lossy(&out.stdout));
        assert_eq!(std::fs::read(packed).unwrap()[6], mode, "{flags:?}: container mode");
        let info = komla(&["info", packed]);
        assert!(String::from_utf8_lossy(&info.stdout).contains(model), "{flags:?}: info");
        let out = komla(&["decompress", packed, "-o", restored]);
        assert!(out.status.success(), "{flags:?}: {}", String::from_utf8_lossy(&out.stderr));
        assert!(std::fs::read(restored).unwrap() == original, "{flags:?}: restored file differs");
    }
    let out = komla(&["compress", "--fast", "--maximum", src, "-o", packed]);
    assert!(!out.status.success(), "two JPEG modes at once must be refused");
    std::fs::remove_dir_all(&dir).unwrap();
}
