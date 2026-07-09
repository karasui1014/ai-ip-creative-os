#!/bin/bash
# ローカルでAI IPクリエイティブOSを起動します(終了はこのウィンドウでCtrl+C)
cd "$(dirname "$0")"
open "http://localhost:8955"
python3 -m http.server 8955
