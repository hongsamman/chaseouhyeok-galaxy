#!/usr/bin/env bash
# 차서혁 갤럭시 페이지 → GitHub Pages
# 사용: ./deploy.sh            (기본 REPO=hongsamman/chaseohyeok-galaxy)
#       REPO=계정/저장소 ./deploy.sh
set -euo pipefail

REPO="${REPO:-hongsamman/chaseouhyeok-galaxy}"
BRANCH="main"
cd "$(dirname "$0")"

echo "▶ 저장소: $REPO"

if ! gh repo view "$REPO" >/dev/null 2>&1; then
  echo "✗ $REPO 를 볼 수 없습니다. github.com/new 에서 빈 public 저장소를 먼저 만들어 주세요."
  echo "  (또는 Pickle GitHub 연결에 Administration 권한 추가)"
  exit 1
fi

git config user.name  >/dev/null 2>&1 || git config user.name  "${REPO%%/*}"
git config user.email >/dev/null 2>&1 || git config user.email "${REPO%%/*}@users.noreply.github.com"

git init -q 2>/dev/null || true
git branch -M "$BRANCH" 2>/dev/null || true
printf 'shots/\nshots*/\n_dbg*.png\n_standalone_check.png\n_p*.jpg\n' > .gitignore
git add -A
git commit -q -m "차서혁 — 갤럭시 페이지" || echo "(변경 없음)"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "https://github.com/${REPO}.git"
else
  git remote add origin "https://github.com/${REPO}.git"
fi

echo "▶ push"
git push -u origin "$BRANCH"

echo "▶ GitHub Pages 활성화 시도"
if gh api -X POST "/repos/${REPO}/pages" \
     -f "source[branch]=${BRANCH}" -f "source[path]=/" >/dev/null 2>&1; then
  echo "✓ Pages 활성화 요청 완료"
else
  echo "△ Pages API 권한이 없습니다. 저장소 Settings → Pages → Deploy from a branch → ${BRANCH} / (root) 를 한 번 선택해 주세요."
fi

OWNER="${REPO%%/*}"; NAME="${REPO##*/}"
echo
echo "주소: https://${OWNER}.github.io/${NAME}/"
echo "(처음 배포는 1~2분 걸립니다)"
