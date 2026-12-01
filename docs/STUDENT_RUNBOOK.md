# 학생 실행·구성 안내

이 안내는 현재 `4qkddjwjs` 저장소의 코드와 설정을 읽어 작성했습니다. 실행 명령은 적힌 그대로 실행할 수 있도록 정리했지만, 이 안내를 작성하는 동안 서버나 브라우저를 직접 실행하지는 않았습니다.

## 현재 작업 폴더와 문서 경로 차이

Git 최상위에서 `git rev-parse --show-toplevel`을 실행하면 현재 PC의 앱 폴더를 확인할 수 있습니다. 그 폴더 바로 아래에 `public`, `src`, `student`, `tools`가 있습니다. 이 체크아웃에는 `on-client` 하위 폴더가 없습니다. 저장소 경로는 PC마다 다르므로 문서나 설정에 고정 경로로 복사하지 마세요.

기존 [STUDENT_LAUNCH_GUIDE.md](./STUDENT_LAUNCH_GUIDE.md)는 프로젝트 안의 `on-client` 폴더에서 시작하는 배포 구조를 설명합니다. 이 저장소에서는 Git 최상위 폴더가 앱 폴더이므로, 아래 명령은 저장소 최상위에서 실행합니다. 기존 안내 파일은 수정하지 않았습니다.

## 지원 환경과 확인한 버전

| 항목 | 현재 기준 |
|---|---|
| 운영체제·터미널 | Windows, PowerShell |
| 브라우저 | 실행 주소는 `127.0.0.1`입니다. 브라우저 제품·버전 호환성은 이 작업에서 확인하지 않았습니다. |
| 프로젝트 버전 | `package.json`의 `alekov-client-starter` `0.2.21` |
| 프로젝트 Node.js 선언 | `package.json`의 `engines.node`: `24.19.0` |
| 이 작업 환경에서 확인한 버전 | Node.js `v24.21.0`, npm `11.19.0`, Git `2.55.0.windows.5` |
| 패키지 설치 | `package.json`에 외부 npm 의존성이 없습니다. 저장소 최상위에 `package-lock.json`도 없어 `npm install`은 실행하지 않았습니다. |

기존 실행 안내는 수업 기준 Node.js `24.19.0`을 권장하고 22~24 버전을 언급하지만, 현재 `package.json`에는 `24.19.0`이 선언돼 있습니다. 이 PC의 Node.js `24.21.0`에서 `npm run check`는 통과했지만, 이것만으로 `24.19.0`과의 전체 호환성이나 서버 실행을 확인한 것은 아닙니다. 재현할 때는 과제 안내의 권장 버전을 우선 따르세요.

이 체크아웃에는 최상위 `aleph.config.json`이 없습니다. `.env.example`은 비밀값 없는 설정 예시이며 `ON_PORT`, `ON_ENGINE_ADAPTER`, `ON_AI_MODEL`, `ON_PROJECT_DIRECTORY`, `ON_APPROVED_PUBLIC_PACKAGES` 등을 다룹니다. 이 문서에는 변수명만 적었습니다. 현재 실행 환경의 실제 설정값은 확인하지 않았으며, 비밀번호·토큰·API 키는 문서나 코드에 복사하지 말고 담당자가 안내한 공식 설정 절차를 따르세요.

## 폴더 구조

```text
4qkddjwjs/                 Git 최상위이자 현재 앱 폴더
├── public/                브라우저 화면과 앱 UI
├── src/
│   ├── server.mjs         로컬 HTTP 서버와 API 경계
│   ├── ai/                서버 측 AI 연결·권한 처리
│   ├── actions/           조치 처리 구성요소
│   └── vulnerabilities/   설치 메타데이터·OSV 조회
├── student/
│   ├── extension.mjs      학생이 작성하는 화면 렌더 함수
│   └── engine-adapter.mjs 선택적 엔진 어댑터
├── tools/
│   └── start-alekov.ps1   Windows 실행 전 확인 및 서버 시작
├── vendor/                서버 측 CLCO 전송 모듈
├── docs/                  제공 안내와 이 학생용 문서
├── .env.example           비밀값 없는 설정 이름 예시
└── package.json           실행 스크립트와 Node.js 선언
```

## 시작·종료·재실행

파일 탐색기에서 Git 최상위 폴더를 열고 주소 표시줄에 `powershell`을 입력해 그 위치에서 새 PowerShell을 여세요. 또는 PowerShell에서 현재 PC에 맞는 저장소 위치로 이동한 뒤 다음을 실행합니다.

```powershell
npm run check
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

`npm run check`는 `student/extension.mjs`의 문법만 확인합니다. 서버를 시작하는 명령은 마지막 줄입니다. 이 저장소에는 `tools/start-alekov.ps1`이 있으므로 해당 스크립트를 우선 사용하고, 프로그램을 설치하거나 전역 실행 정책을 바꾸지 마세요.

기존 실행 안내와 스크립트에 적힌 정상 시작 신호는 다음과 같습니다.

```text
케셰브가 켜졌습니다. 브라우저에서 http://127.0.0.1:5189/ 을 여세요.
서버가 응답한 것만 확인했습니다. AI 연결 상태는 화면에서 따로 확인해 주세요.
```

브라우저에서 `http://127.0.0.1:5189/`를 열고 위쪽 상태 표시와 「보호 현황」 화면이 보이는지 확인합니다. 이 메시지와 화면은 로컬 서버가 응답한다는 뜻일 뿐, 로그인·AI·SDP·XDR 연결 성공을 뜻하지 않습니다.

- **종료:** 서버를 실행한 PowerShell 창에서 `Ctrl+C`를 누릅니다.
- **다시 실행:** 같은 폴더에서 위 시작 명령을 다시 실행합니다.
- **포트 충돌:** 다른 프로그램을 종료하지 말고 시작 명령에 `-Port 5190`을 붙인 뒤 `http://127.0.0.1:5190/`을 엽니다.
- **대체 실행:** `npm start`도 같은 로컬 서버를 시작합니다. `npm run demo`는 예제 데이터 모드이며 실제 시스템 연결이나 성취를 증명하지 않습니다.

## 글로 쓴 구성도와 데이터 흐름

```text
[브라우저: public/index.html + public/app.js]
          │ same-origin HTTP /api/*
          ▼
[로컬 Node.js 서버: src/server.mjs]
          ├── [엔진 어댑터] ── 접근 판정·접속/XDR 기록
          │      기본 연결 없음 또는 예제 모드.
          │      SDP/엔진 연결은 담당자가 구성한 경우에만 사용합니다.
          ├── [src/ai/service.mjs → vendor/clco-http.mjs] ── [CLCO AI 게이트웨이]
          │      서버 측 설정·권한이 준비된 경우에만 요청합니다.
          └── [src/vulnerabilities/project-scan.mjs → src/vulnerabilities/osv.mjs]
                 ├── 설정된 프로젝트의 package-lock.json 및 설치 메타데이터
                 └── 허용된 공개 패키지 이름·정확한 버전만 OSV 조회

[public/app.js가 만든 상태 스냅샷] ──> [student/extension.mjs 렌더 함수]
                                            └── DOM 표시만 담당
```

브라우저 UI는 같은 로컬 서버의 API를 호출합니다. 서버는 설정된 엔진·AI 서비스·취약점 조회기를 경유하며, 학생 렌더 함수가 직접 API 요청이나 자격 증명 처리를 하지는 않습니다. 현재 연결 설정을 확인하지 않았으므로 실제 회사 시스템, AI 게이트웨이 또는 OSV 조회가 연결됐다고 단정하지 않습니다.

## 제공 기능과 학생 작성 기능의 경계

| 영역 | 실제 파일 | 책임과 확인 범위 |
|---|---|---|
| 제공 브라우저 UI | `public/index.html`, `public/app.js` | 메뉴·버튼, API 요청, 상태 스냅샷, 요청 취소·새로고침 흐름을 관리합니다. 이 단계에서 수정하지 않았습니다. |
| 제공 로컬 서버 | `src/server.mjs` | `127.0.0.1`에 기본 포트 `5189`로 바인딩하고 앱 API를 제공합니다. 서버 시작만으로 외부 연동 성공을 보장하지 않습니다. |
| 접근·기록 엔진 | `src/engine.mjs`, `student/engine-adapter.mjs` 및 담당자 구성 | 예제·연결 없음·승인된 호스트 어댑터를 구분합니다. 실제 사용자 범위는 담당자 설정이 있어야 합니다. |
| AI 처리 | `src/ai/service.mjs`, `vendor/clco-http.mjs` | 서버 측 권한 확인과 AI 전송을 담당합니다. 비밀값은 브라우저 학생 코드에 전달하지 않습니다. |
| 취약점 조회 | `src/vulnerabilities/project-scan.mjs`, `src/vulnerabilities/osv.mjs` | 설정된 lockfile·설치 메타데이터와 승인된 공개 패키지만 대조합니다. 미설정·미조회·일부 실패는 취약점 없음과 다릅니다. |
| 학생 기본 렌더러 | `student/extension.mjs` | `renderIdentity`, `renderDecision`, `renderEvents`, `renderStatus`, `renderAiConnection`이 제공 화면에서 받은 상태를 DOM으로 표시합니다. 서버 기능이나 권한을 만들지 않습니다. |
| 취약점 결과 렌더러 | `student/extension.mjs` → `renderVulnerabilities({ status, mode, data, error })` | 바깥 상태 `idle/loading/error/ok`와 전체·패키지별 조회 상태를 구분합니다. `partial`에서도 전달된 취약점 ID를 렌더링하며, `none_found`는 조회 범위에 한정하고 전체 안전을 보장하지 않는다고 안내합니다. |
| AI 설명·조치 렌더러 | `student/extension.mjs` → `renderExplanation`, `renderAction` | 사건 근거·상태·제안과 서버 조치 상태를 표시합니다. AI 제안 표시만으로 조치를 실행하지 않으며, 제공 화면의 서버 요청·사람 확인 절차를 대체하지 않습니다. |

## 오류 확인 순서와 미확인 범위

| 증상·상태 | 확인 및 다음 조치 |
|---|---|
| `Node.js 가 없습니다` 또는 버전 안내 | `node --version`을 확인하고 과제 기준 Node.js를 설치한 뒤 새 PowerShell을 엽니다. |
| 포트 `5189` 사용 중 | 다른 프로세스를 종료하지 말고 `-Port 5190`과 해당 브라우저 주소를 사용합니다. |
| 브라우저가 열리지 않음 | PowerShell 서버 창이 계속 실행 중인지, 시작 출력의 주소·포트와 브라우저 주소가 같은지 확인합니다. |
| 앱은 열리지만 AI·계정·SDP 오류 | 로컬 서버 시작과 구분합니다. 오류 코드는 [CONNECTION_TROUBLESHOOT.md](./CONNECTION_TROUBLESHOOT.md), 연결은 담당자가 안내한 [AI_SETUP_GUIDE.md](./AI_SETUP_GUIDE.md) 또는 [SDP_HOST_CONNECTION.md](./SDP_HOST_CONNECTION.md)를 확인합니다. 비밀값을 문서·채팅에 복사하지 않습니다. |
| OSV가 `not_configured`, `not_checked`, `partial`, `unverifiable` | 설정·승인·조회 실패 상태를 구분합니다. 이를 취약점 없음이나 앱 안전으로 바꾸지 말고 담당자에게 설정 대상 여부를 확인합니다. |

이 작업에서 실제로 확인한 것은 버전 출력, 저장소 파일·설정의 존재 여부, `npm run check` 및 코드 검토입니다. 새 PowerShell에서 서버를 시작하거나 브라우저 화면을 확인하지 않았습니다. 실제 AI/SDP/XDR 연결, 로그인, OSV 원격 조회, 패키지 버전과 라이브 화면의 대조도 미확인입니다. 공식 커밋 판정은 별도 제출 절차이며 이 문서나 로컬 검사가 통과를 뜻하지 않습니다.

## 직접 확인할 첫 단계

새 PowerShell에서 위 명령을 따라 실행해 시작 출력과 `http://127.0.0.1:5189/` 화면을 확인합니다. 기존 파일·설정은 바꾸지 말고, 연결 오류가 있으면 실제 오류 코드와 위 확인 순서만 대조하세요. 확인하지 못한 기능은 미확인으로 남깁니다.
