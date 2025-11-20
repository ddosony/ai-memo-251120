<!-- dcdcbb9d-15e7-4621-b271-f862fec12890 d4448799-160b-42e3-9d11-f049e9b86b8c -->
# 메모 상세 뷰 구현 계획

1. 상태 및 이벤트 확장 (`src/app/page.tsx`)

- `selectedMemo`/`isViewerOpen` 상태와 `handleViewMemo`, `handleCloseViewer` 함수를 추가하고 `MemoList`와 새 모달 컴포넌트에 전달합니다.
- 모달에서 편집·삭제를 호출할 때 기존 폼 로직과 연계되도록, 편집 시 폼을 열고 삭제 후 목록을 갱신하며 모달을 닫는 흐름을 정의합니다.

2. 메모 카드 클릭 처리 (`src/components/MemoList.tsx`, `src/components/MemoItem.tsx`)

- `MemoList`에 `onSelectMemo` prop을 추가하고 각 `MemoItem`에 전달합니다.
- 카드 전체에 `onClick`을 연결해 상세 뷰를 열되, 카드 내부 편집/삭제 버튼은 `stopPropagation`으로 카드 클릭과 분리합니다.

3. 상세 뷰 모달 컴포넌트 추가 (`src/components/MemoViewer.tsx`)

- 선택된 메모 정보를 표시하는 모달을 새로 만들고 ESC 키 및 배경 클릭 시 닫히도록 `useEffect`와 오버레이 레이어를 구성합니다.
- 모달 내에서 편집/삭제 버튼(아이콘+라벨)을 배치해 상위에서 전달된 핸들러를 호출하고, 본문/태그/메타데이터를 읽기 전용으로 보여줍니다.

4. 스타일 및 접근성 정리 (`src/components/MemoViewer.tsx`, `globals.css` 필요 시)

- 포커스 트랩 없이도 ESC/배경으로 빠르게 닫히도록 ARIA 속성(`role="dialog"`, `aria-modal`)을 부여합니다.
- 모달가 애플리케이션의 기존 디자인(라운딩, 섀도우, 컬러 팔레트)과 어울리도록 Tailwind 유틸 클래스를 적용하고 반응형 여백을 조정합니다.

### To-dos

- [ ] 페이지 상태/핸들러에 상세 뷰 흐름 추가
- [ ] MemoList/Item에 onSelectMemo 전달 및 카드 클릭 처리
- [ ] MemoViewer 모달 컴포넌트 구현