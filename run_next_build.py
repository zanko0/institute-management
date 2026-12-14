import subprocess
import sys
result = subprocess.run(
    ['cmd', '/c', 'cd C:\\Users\\StartClick\\Desktop\\project\\institute-management\\Working && npx --no-install next build 2>&1'],
    capture_output=True, text=True, timeout=300
)
print("STDOUT:")
print(result.stdout)
print("STDERR:")
print(result.stderr)
print("Return code:", result.returncode)