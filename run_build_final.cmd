@echo off
cd /d "C:\Users\StartClick\Desktop\project\institute-management Working"
npx --no-install next build 2>&1 >build_result.txt
findstr "Error:" build_result.txt