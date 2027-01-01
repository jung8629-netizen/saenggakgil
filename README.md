# 지음

부모가 짓고, 아이가 지어 가는 마을.

초등 6학년을 위한 가족용 학습 웹앱입니다. 정답 대신 질문으로 안내하고, 풀이를 말로 설명해야 단원이 끝납니다.

- `src/` 화면 코드 (React)
- `src/three.js` 코드로 그린 섬 마을, 이웃, 꾸미기 물건, 전개도
- `src/comic.js` 이야기와 개념을 설명하는 만화 대본
- `src/mission.js` 학습 시간과 미션 보상 규칙
- 기록, 채점 기준, 녹음은 이 저장소가 아니라 Supabase에 있습니다. 정답은 코드에 넣지 않습니다.

`npm install` 뒤 `npm run dev`로 실행하고, `npm run build`로 배포 파일을 만듭니다. 배포 파일은 `gh-pages` 브랜치에 올립니다.

사용한 공개 라이브러리: Motion, dnd-kit, NumberFlow, canvas-confetti (MIT 등), three.js
