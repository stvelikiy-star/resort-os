"""Exit zero only for Maestro's specific pre-flow XCTest startup timeout."""

from pathlib import Path
import re
import sys


def is_preflow_timeout(log_path: Path, debug_dir: Path) -> bool:
    try:
        logs = [log_path, *sorted(debug_dir.rglob("maestro.log"))]
        if len(logs) > 4 or any(path.stat().st_size > 1024 * 1024 for path in logs):
            return False
        contents = [
            re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", path.read_text(encoding="utf-8")).lower()
            for path in logs
        ]
        # Command/JUnit evidence is a veto even if the console omitted a marker.
        flow_output = any(
            path.name.startswith("commands-") or path.suffix == ".xml"
            for path in debug_dir.rglob("*") if path.is_file()
        )
    except (OSError, UnicodeError):
        return False

    startup_error = (
        "iosdrivertimeoutexception: ios driver not ready in time, consider increasing "
        "timeout by configuring maestro_driver_startup_timeout env variable"
    )
    flow_markers = (
        "running on", "running flow", "start flow", "launch app", "launchapp",
        "assert", "selector", "not visible", "flow execution", "commands completed",
    )
    return (
        startup_error in contents[0]
        and not flow_output
        and not any(marker in log for log in contents for marker in flow_markers)
    )


if __name__ == "__main__":
    sys.exit(0 if len(sys.argv) == 3 and is_preflow_timeout(Path(sys.argv[1]), Path(sys.argv[2])) else 1)
