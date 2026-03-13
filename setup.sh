#!/bin/bash
# Sylithe Gov Agent — Bootstrap Script
# Run from the 'Sylithe Agent' directory:  bash setup.sh

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "┌─────────────────────────────────────────────┐"
echo "│     SYLITHE GOV AGENT — Setup               │"
echo "└─────────────────────────────────────────────┘"
echo ""

# ─── Frontend ─────────────────────────────────────
echo "▶ Installing frontend dependencies…"
cd "$SCRIPT_DIR/frontend"
npm install

echo ""
echo "✓ Installation complete!"
echo ""
echo "To start the dev server:"
echo "  cd \"$SCRIPT_DIR/frontend\" && npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "Available pages:"
echo "  / .................... Landing Page"
echo "  /onboarding .......... 5-step Profile Wizard"
echo "  /dashboard ........... Main Dashboard (7 panels)"
echo "  /schemes ............. Scheme Discovery Feed"
echo "  /applications ........ Application Timeline"
echo "  /documents ........... Document Vault + OCR"
echo "  /notifications ....... Notification Feed"
echo "  /profile ............. Citizen Profile"
echo "  /agent ............... Agent Monitor + n8n Status"
