@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang mo Studio Thiep Moi tai http://127.0.0.1:5181 ...
start "" http://127.0.0.1:5181
python -m http.server 5181 --bind 127.0.0.1
