// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions } = {}) {
      const root = document.createElement('div');
      const deviceStatuses = {
        compliant: '보안 기준 충족',
        noncompliant: '보안 기준 미충족',
        unknown: '확인 불가',
      };
      const sessionStatuses = {
        active: '활성',
        expired: '만료',
        revoked: '철회됨',
        unknown: '확인 불가',
      };
      const modeLabels = {
        demo: '예제 자료',
        disconnected: '연결 없음',
        unknown: '확인 불가',
      };
      const addText = (parent, tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        parent.append(element);
        return element;
      };
      const valueText = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );
      const statusText = (labels, status) => (
        Object.hasOwn(labels, status) ? labels[status] : '확인 불가'
      );
      const renderResource = (title, resource, renderData) => {
        const section = document.createElement('section');
        addText(section, 'h3', title);
        if (Object.hasOwn(modeLabels, resource?.mode)) {
          addText(section, 'p', modeLabels[resource.mode]);
        }

        if (resource?.status === 'loading') {
          addText(section, 'p', '불러오는 중');
        } else if (resource?.status === 'error') {
          const message = valueText(resource.error?.message);
          addText(section, 'p', `연결 실패: ${message}`);
        } else if (resource?.status === 'ok') {
          renderData(section, resource.data);
        } else {
          addText(section, 'p', '확인 불가');
        }

        root.append(section);
      };

      renderResource('로그인 사용자·현재 기기·세션', me, (section, data) => {
        const user = data?.user;
        const device = data?.device;
        const session = data?.session;
        addText(section, 'p', `사용자: ${valueText(user?.label)}`);
        addText(section, 'p', `사용자 ID: ${valueText(user?.id)}`);
        addText(section, 'p', `기기: ${valueText(device?.label)}`);
        addText(section, 'p', `기기 ID: ${valueText(device?.id)}`);
        addText(section, 'p', `기기 상태: ${statusText(deviceStatuses, device?.status)}`);
        addText(section, 'p', `세션 ID: ${valueText(session?.id)}`);
        addText(section, 'p', `세션 상태: ${statusText(sessionStatuses, session?.status)}`);
      });

      renderResource('기기 목록', devices, (section, data) => {
        if (!Array.isArray(data) || data.length === 0) {
          addText(section, 'p', '확인 불가');
          return;
        }
        const list = document.createElement('ul');
        for (const device of data) {
          const item = document.createElement('li');
          item.textContent = `${valueText(device?.label)} · ${valueText(device?.id)} · ${statusText(deviceStatuses, device?.status)}`;
          list.append(item);
        }
        section.append(list);
      });

      renderResource('세션 목록', sessions, (section, data) => {
        if (!Array.isArray(data) || data.length === 0) {
          addText(section, 'p', '확인 불가');
          return;
        }
        const list = document.createElement('ul');
        for (const session of data) {
          const item = document.createElement('li');
          item.textContent = `${valueText(session?.id)} · ${statusText(sessionStatuses, session?.status)}`;
          list.append(item);
        }
        section.append(list);
      });

      return root;
    },
    renderDecision({ status, data, error, appId } = {}) {
      const root = document.createElement('div');
      const addText = value => {
        const paragraph = document.createElement('p');
        paragraph.textContent = value;
        root.append(paragraph);
      };
      const valueText = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );

      const selectedAppId = data?.appId || appId;
      if (selectedAppId) addText(`앱 ID: ${valueText(selectedAppId)}`);

      if (status === 'idle') {
        addText('앱을 골라 접속을 요청하세요.');
      } else if (status === 'loading') {
        addText('판정 확인 중');
      } else if (status === 'error') {
        addText(`요청 실패: ${valueText(error?.message)}`);
        addText('접근 거부 판정이 아닙니다.');
      } else if (status === 'ok') {
        const decision = (
          typeof data?.decision === 'string' && data.decision.trim()
            ? data.decision
            : 'unknown'
        );
        const labels = {
          allow: '접근 허용(allow)',
          deny: '접근 거부(deny)',
          challenge: '추가 확인 필요(challenge)',
          unknown: '확인 불가(unknown)',
        };
        const label = Object.hasOwn(labels, decision)
          ? labels[decision]
          : `확인 불가(unknown) · 원래 값: ${decision}`;
        addText(label);
        if (decision === 'allow') {
          addText('정책상 접근 허용이며 실제 앱 접속 성공을 보장하지 않습니다.');
        } else if (decision === 'challenge') {
          addText('이 앱이 추가 확인 절차를 대신 수행하지 않습니다.');
        }
        addText(`판정 이유: ${valueText(data?.reason)}`);
        addText(`판정 시각: ${valueText(data?.checkedAt)}`);
      } else {
        addText('확인 불가(unknown)');
      }

      return root;
    },
    renderEvents({ status, data, error } = {}) {
      const root = document.createElement('div');
      const addText = (parent, tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        parent.append(element);
        return element;
      };
      const textValue = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );
      const kindLabels = {
        access: '접속',
        xdr: 'XDR 경보',
      };
      const stateLabels = {
        access: {
          allowed: '허용',
          denied: '거부',
          unknown: '확인 불가(unknown)',
        },
        session: {
          active: '활성',
          expired: '만료',
          revoked: '철회됨',
          unknown: '확인 불가(unknown)',
        },
        device: {
          compliant: '보안 기준 충족',
          noncompliant: '보안 기준 미충족',
          unknown: '확인 불가(unknown)',
        },
      };
      const stateText = (kind, value) => {
        const original = (
          typeof value === 'string' && value.trim() ? value : 'unknown'
        );
        const labels = stateLabels[kind];
        const label = Object.hasOwn(labels, original)
          ? labels[original]
          : `확인 불가(${original})`;
        return `${original} — ${label}`;
      };

      if (status === 'error') {
        const message = textValue(error?.message);
        addText(
          root,
          'p',
          error?.code === 'CONTRACT_MISMATCH'
            ? `확인 불가: ${message}`
            : `기록을 불러오지 못했습니다: ${message}`,
        );
        return root;
      }
      if (status === 'loading') {
        addText(root, 'p', '기록을 불러오는 중입니다.');
        return root;
      }
      if (status !== 'ok') {
        addText(root, 'p', '확인 불가');
        return root;
      }
      if (!Array.isArray(data)) {
        addText(root, 'p', '확인 불가: 기록 형식을 확인할 수 없습니다.');
        return root;
      }

      const events = data.slice().sort((left, right) => {
        const leftTime = Date.parse(left?.at);
        const rightTime = Date.parse(right?.at);
        const leftOrder = Number.isFinite(leftTime) ? leftTime : Number.NEGATIVE_INFINITY;
        const rightOrder = Number.isFinite(rightTime) ? rightTime : Number.NEGATIVE_INFINITY;
        if (leftOrder === rightOrder) return 0;
        return rightOrder > leftOrder ? 1 : -1;
      });
      const selected = {
        kind: 'all',
        appId: 'all',
        access: 'all',
      };
      const filters = document.createElement('div');
      const count = document.createElement('p');
      const list = document.createElement('ul');
      const details = document.createElement('div');
      root.append(filters, count, list, details);

      const addFilter = (key, accessibleName, getValue, getLabel) => {
        const label = document.createElement('label');
        const labelText = document.createElement('span');
        labelText.textContent = accessibleName;
        const select = document.createElement('select');
        select.setAttribute('aria-label', accessibleName);

        const allOption = document.createElement('option');
        allOption.value = 'all';
        allOption.textContent = '전체';
        select.append(allOption);

        const values = [...new Set(events
          .map(getValue)
          .filter(value => typeof value === 'string'))];
        for (const value of values) {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = getLabel(value);
          select.append(option);
        }

        label.append(labelText, select);
        filters.append(label);
        select.addEventListener('change', () => {
          selected[key] = select.value;
          renderList();
        });
      };

      const kindText = value => (
        Object.hasOwn(kindLabels, value)
          ? `${kindLabels[value]}(${value})`
          : `확인 불가(${value || 'unknown'})`
      );
      const accessText = value => (
        Object.hasOwn(stateLabels.access, value)
          ? `${stateLabels.access[value]}(${value})`
          : `확인 불가(${value || 'unknown'})`
      );
      addFilter('kind', '기록 종류', event => event.kind, kindText);
      addFilter(
        'appId',
        '업무 앱',
        event => event.appId,
        value => value || '앱을 확인할 수 없음',
      );
      addFilter('access', '접속 상태', event => event.state?.access, accessText);

      const renderDetails = event => {
        details.replaceChildren();
        if (!event) return;

        const eventId = textValue(event.id);
        const detail = document.createElement('section');
        detail.setAttribute('data-student-event-detail', eventId);
        addText(detail, 'h3', `${eventId} 상세`);
        addText(detail, 'p', `사건 ID: ${eventId}`);
        addText(
          detail,
          'p',
          `앱: ${typeof event.appId === 'string' && event.appId
            ? event.appId
            : '앱을 확인할 수 없음'}`,
        );

        const addEntries = (title, entries) => {
          const section = document.createElement('section');
          addText(section, 'h4', title);
          if (!Array.isArray(entries) || entries.length === 0) {
            addText(section, 'p', '표시할 항목이 없습니다.');
          } else {
            const entryList = document.createElement('ul');
            for (const entry of entries) {
              const item = document.createElement('li');
              item.textContent = `${textValue(entry?.id)}: ${textValue(entry?.text)}`;
              entryList.append(item);
            }
            section.append(entryList);
          }
          detail.append(section);
        };
        addEntries('근거', event.evidence);
        addEntries('규칙', event.rules);

        const state = event.state || {};
        const stateSection = document.createElement('section');
        addText(stateSection, 'h4', '접속 상태');
        addText(stateSection, 'p', `접근: ${stateText('access', state.access)}`);
        addText(stateSection, 'p', `세션: ${stateText('session', state.session)}`);
        addText(stateSection, 'p', `기기: ${stateText('device', state.device)}`);
        detail.append(stateSection);

        const supportedActions = Array.isArray(event.supportedActions)
          ? event.supportedActions.filter(action => typeof action === 'string' && action.trim())
          : [];
        if (supportedActions.length > 0) {
          const actionSection = document.createElement('section');
          addText(actionSection, 'h4', '미지원 조치');
          addText(actionSection, 'p', '조치 실행 연결은 준비 중입니다.');
          for (const action of supportedActions) {
            const button = document.createElement('button');
            button.type = 'button';
            button.disabled = true;
            button.textContent = `${action} 미지원`;
            actionSection.append(button);
          }
          detail.append(actionSection);
        }

        details.append(detail);
      };

      const renderList = () => {
        list.replaceChildren();
        renderDetails(null);
        const visible = events.filter(event => (
          (selected.kind === 'all' || event.kind === selected.kind)
          && (selected.appId === 'all' || event.appId === selected.appId)
          && (selected.access === 'all' || event.state?.access === selected.access)
        ));
        count.textContent = `표시 건수: ${visible.length}`;

        if (visible.length === 0) {
          addText(
            list,
            'li',
            events.length === 0
              ? '표시할 기록이 없습니다.'
              : '선택한 필터와 일치하는 기록이 없습니다.',
          );
          return;
        }

        for (const event of visible) {
          const eventId = textValue(event.id);
          const row = document.createElement('li');
          row.setAttribute('data-student-event-id', eventId);
          addText(row, 'p', `사건 ID: ${eventId}`);
          addText(row, 'p', `시각: ${textValue(event.at)}`);
          addText(row, 'p', `종류: ${kindText(event.kind)}`);
          addText(
            row,
            'p',
            `앱: ${typeof event.appId === 'string' && event.appId
              ? event.appId
              : '앱을 확인할 수 없음'}`,
          );
          addText(row, 'p', `요약: ${textValue(event.summary)}`);
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = `${eventId} 상세`;
          button.addEventListener('click', () => renderDetails(event));
          row.append(button);
          list.append(row);
        }
      };

      renderList();
      return root;
    },
    renderStatus({ devices, sessions, notifications, diagnostics, mode } = {}) {
      const root = document.createElement('div');
      const addText = (parent, tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        parent.append(element);
        return element;
      };
      const textValue = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );
      const deviceStatuses = {
        compliant: '보안 기준 충족',
        noncompliant: '보안 기준 미충족',
        unknown: '확인 불가(unknown)',
      };
      const sessionStatuses = {
        active: '활성',
        expired: '만료',
        revoked: '철회됨',
        unknown: '확인 불가(unknown)',
      };
      const statusText = (labels, value) => {
        const original = typeof value === 'string' && value.trim() ? value : 'unknown';
        const label = Object.hasOwn(labels, original)
          ? labels[original]
          : `확인 불가(${original})`;
        return `${original} — ${label}`;
      };
      const modeLabels = {
        demo: '예제 자료',
        disconnected: '연결 없음',
        unknown: '확인 불가',
      };
      if (Object.hasOwn(modeLabels, mode)) {
        addText(root, 'p', `현재 모드: ${modeLabels[mode]}`);
      }

      const renderResource = (title, resource, emptyMessage, renderData, contextText) => {
        const section = document.createElement('section');
        addText(section, 'h3', title);
        if (contextText) addText(section, 'p', contextText);
        if (resource?.status === 'loading') {
          addText(section, 'p', `${title} 정보를 불러오는 중입니다.`);
        } else if (resource?.status === 'error') {
          const message = textValue(resource.error?.message);
          const errorInfo = `${resource.error?.code || ''} ${message}`;
          const timeout = /timeout|timed[\s_-]?out|시간 초과/i.test(errorInfo);
          addText(
            section,
            'p',
            timeout
              ? `${title} 정보를 불러오지 못했습니다. 요청 시간 초과: ${message}`
              : `${title} 정보를 불러오지 못했습니다: ${message}`,
          );
          addText(section, 'p', '다시 시도하려면 위쪽 다시 불러오기 버튼을 직접 누르세요.');
        } else if (resource?.status === 'ok') {
          if (!Array.isArray(resource.data)) {
            addText(section, 'p', `${title} 정보를 확인할 수 없습니다.`);
          } else if (resource.data.length === 0) {
            addText(section, 'p', emptyMessage);
          } else {
            renderData(section, resource.data);
          }
        } else {
          addText(section, 'p', `${title} 상태를 확인할 수 없습니다.`);
        }
        root.append(section);
      };

      renderResource('기기', devices, '등록된 기기가 없습니다.', (section, data) => {
        const list = document.createElement('ul');
        for (const device of data) {
          const item = document.createElement('li');
          item.textContent = `${textValue(device?.label)} · ${textValue(device?.id)} · ${statusText(deviceStatuses, device?.status)}`;
          list.append(item);
        }
        section.append(list);
      });

      renderResource('세션', sessions, '현재 연결이 없습니다.', (section, data) => {
        const list = document.createElement('ul');
        for (const session of data) {
          const item = document.createElement('li');
          item.textContent = `${textValue(session?.id)} · ${statusText(sessionStatuses, session?.status)}`;
          list.append(item);
        }
        section.append(list);
      }, '현재 검증된 연결 하나만 표시하며 과거 세션 전체 목록이 아닙니다.');

      const notificationSection = document.createElement('section');
      addText(notificationSection, 'h3', '알림');
      if (!Array.isArray(notifications)) {
        addText(notificationSection, 'p', '알림을 확인할 수 없습니다.');
      } else if (notifications.length === 0) {
        addText(notificationSection, 'p', '주의할 알림이 없습니다.');
      } else {
        const list = document.createElement('ul');
        for (const notification of notifications) {
          const code = typeof notification?.code === 'string'
            && /^[a-z0-9._-]{1,64}$/iu.test(notification.code)
            ? notification.code
            : '확인 불가';
          const item = document.createElement('li');
          item.textContent = `${textValue(notification?.resource)} · ${code} · ${textValue(notification?.message)}`;
          list.append(item);
        }
        notificationSection.append(list);
      }
      root.append(notificationSection);

      const diagnosticSection = document.createElement('section');
      addText(diagnosticSection, 'h3', '도움정보');
      const diagnosticData = diagnostics?.data || {};
      const safeDiagnostics = {
        requestId: textValue(diagnosticData.requestId),
        component: textValue(diagnosticData.component),
        version: textValue(diagnosticData.version),
        checkedAt: textValue(diagnosticData.checkedAt),
        engine: {
          mode: textValue(diagnosticData.engine?.mode),
          code: textValue(diagnosticData.engine?.code),
        },
      };
      if (diagnostics?.status === 'loading') {
        addText(diagnosticSection, 'p', '도움정보를 불러오는 중입니다.');
      } else if (diagnostics?.status === 'error') {
        addText(
          diagnosticSection,
          'p',
          `도움정보를 불러오지 못했습니다: ${textValue(diagnostics.error?.message)}`,
        );
      } else if (diagnostics?.status === 'ok') {
        addText(diagnosticSection, 'p', `requestId: ${safeDiagnostics.requestId}`);
        addText(diagnosticSection, 'p', `component: ${safeDiagnostics.component}`);
        addText(diagnosticSection, 'p', `version: ${safeDiagnostics.version}`);
        addText(diagnosticSection, 'p', `checkedAt: ${safeDiagnostics.checkedAt}`);
        addText(diagnosticSection, 'p', `engine.mode: ${safeDiagnostics.engine.mode}`);
        addText(diagnosticSection, 'p', `engine.code: ${safeDiagnostics.engine.code}`);
      } else {
        addText(diagnosticSection, 'p', '도움정보를 확인할 수 없습니다.');
      }
      addText(diagnosticSection, 'p', '비밀번호·토큰·API 키는 복사 항목에 포함하지 않습니다.');
      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.textContent = '도움정보 복사';
      const copyStatus = addText(diagnosticSection, 'p', '');
      copyButton.addEventListener('click', async () => {
        if (diagnostics?.status !== 'ok') {
          copyStatus.textContent = '진단 정보가 준비되지 않아 복사할 수 없습니다.';
          return;
        }
        if (typeof navigator === 'undefined'
            || typeof navigator.clipboard?.writeText !== 'function') {
          copyStatus.textContent = '이 브라우저는 클립보드 복사를 지원하지 않습니다.';
          return;
        }
        try {
          await navigator.clipboard.writeText(JSON.stringify(safeDiagnostics, null, 2));
          copyStatus.textContent = '도움정보를 클립보드에 복사했습니다.';
        } catch (copyError) {
          copyStatus.textContent = `도움정보를 복사하지 못했습니다: ${textValue(copyError?.message)}`;
        }
      });
      diagnosticSection.append(copyButton);
      root.append(diagnosticSection);
      return root;
    },
    renderVulnerabilities({ status, mode, data, error } = {}) {
      const root = document.createElement('section');
      const addText = (parent, tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        parent.append(element);
        return element;
      };
      const displayValue = value => {
        if (typeof value === 'string' && value.trim()) return value;
        if (typeof value === 'number' && Number.isFinite(value)) return String(value);
        return null;
      };
      const addField = (parent, label, value) => {
        const text = displayValue(value);
        if (text !== null) addText(parent, 'p', `${label}: ${text}`);
      };

      if (status === 'idle') {
        addText(root, 'h3', '취약점 조회 전(idle)');
        addText(root, 'p', '아직 OSV 취약점 조회를 시작하지 않았습니다.');
        return root;
      }
      if (status === 'loading') {
        addText(root, 'h3', 'OSV 취약점 조회 중(loading)');
        addText(root, 'p', '현재 조회 결과는 아직 확정되지 않았습니다.');
        return root;
      }
      if (status === 'error') {
        addText(root, 'h3', 'OSV 취약점 조회 실패(error)');
        const message = displayValue(error?.message);
        addText(root, 'p', `조회 실패: ${message ?? '오류 메시지를 확인할 수 없습니다.'}`);
        return root;
      }
      if (status !== 'ok') {
        addText(root, 'h3', `취약점 조회 상태 확인 불가(${displayValue(status) ?? 'unknown'})`);
        return root;
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        addText(root, 'h3', '취약점 조회 결과 확인 불가');
        addText(root, 'p', '조회 결과 형식을 확인할 수 없습니다.');
        return root;
      }

      const overallStatuses = {
        complete: '모두 조회(complete)',
        partial: '일부 조회 실패(partial)',
        not_checked: '아직 조회 안 함(not_checked)',
        not_configured: '조회 준비 미완료(not_configured)',
        unverifiable: 'lock 파일 확인 불가(unverifiable)',
      };
      const packageStatuses = {
        known_vulnerabilities: '알려진 항목 있음(known_vulnerabilities)',
        none_found: '조회 범위에서 알려진 항목 없음(none_found)',
        unverifiable: '조회 확인 불가(unverifiable)',
      };

      addText(root, 'h3', overallStatuses[data.status] ?? (
        `전체 조회 상태 확인 불가(${displayValue(data.status) ?? 'unknown'})`
      ));
      if (displayValue(mode) !== null) addField(root, 'mode', mode);
      addText(root, 'p', '전체 결과는 package-lock.json과 설치 node_modules의 메타데이터를 대조한 범위입니다.');
      addField(root, 'lockfileVersion', data.lockfileVersion);
      addField(root, 'lockfileHash', data.lockfileHash);
      addField(root, 'checkedAt', data.checkedAt);

      if (data.status === 'partial') {
        addText(root, 'p', '일부 조회가 실패했습니다. 이미 받은 취약점 ID는 유지하며, 조회하지 못한 항목은 취약점 없음으로 간주하지 않습니다.');
      } else if (data.status === 'not_checked') {
        addText(root, 'p', '승인된 공개 조회 대상이 없어 아직 조회하지 않았을 수 있습니다. 이는 취약점 없음 판정이 아닙니다.');
      } else if (data.status === 'not_configured') {
        addText(root, 'p', '조회 대상 프로젝트 설정이 필요합니다. 이는 취약점 없음 판정이 아닙니다.');
      } else if (data.status === 'unverifiable') {
        addText(root, 'p', 'lock 파일 또는 설치 메타데이터를 확인할 수 없어 전체 조회 결과를 검증할 수 없습니다.');
      }

      if (!Array.isArray(data.packages)) {
        addText(root, 'p', '패키지 목록을 확인할 수 없습니다. 취약점 없음으로 간주하지 않습니다.');
        return root;
      }
      if (data.packages.length === 0) {
        addText(root, 'p', '조회 대상 패키지가 없습니다. 이는 취약점 없음 판정이 아닙니다.');
        return root;
      }

      const packageList = document.createElement('ul');
      for (const pkg of data.packages) {
        const row = document.createElement('li');
        const name = displayValue(pkg?.name);
        const version = displayValue(pkg?.version);
        if (name !== null) row.setAttribute('data-student-package-name', name);
        if (version !== null) row.setAttribute('data-student-package-version', version);

        addText(row, 'h4', `${name ?? '패키지 이름 확인 불가'}@${version ?? '설치 버전 확인 불가'}`);
        addText(row, 'p', `status: ${packageStatuses[pkg?.status] ?? `조회 상태 확인 불가(${displayValue(pkg?.status) ?? 'unknown'})`}`);
        addField(row, 'source', pkg?.source);
        addField(row, 'checkedAt', pkg?.checkedAt);

        const vulnerabilities = Array.isArray(pkg?.vulnerabilities)
          ? pkg.vulnerabilities
          : null;
        if (pkg?.status === 'unverifiable' && vulnerabilities?.length) {
          addText(row, 'p', '일부 확인·전체 조회 확인 불가(unverifiable). 받은 취약점 ID는 유지합니다.');
        }
        if (vulnerabilities === null) {
          addText(row, 'p', '취약점 항목 목록을 확인할 수 없습니다. 취약점 없음으로 간주하지 않습니다.');
        } else if (vulnerabilities.length === 0) {
          if (pkg?.status === 'none_found') {
            addText(row, 'p', '이 패키지의 조회 범위에서 알려진 취약점 항목이 없습니다. 이것만으로 패키지나 앱 전체의 안전을 보장하지 않습니다.');
          } else if (pkg?.status === 'known_vulnerabilities') {
            addText(row, 'p', '알려진 항목 있음 상태와 취약점 목록이 일치하지 않아 결과를 확인할 수 없습니다.');
          } else {
            addText(row, 'p', '취약점 항목이 확인되지 않았지만 조회 완료 또는 취약점 없음을 의미하지 않습니다.');
          }
        } else {
          const findings = document.createElement('ul');
          for (const vulnerability of vulnerabilities) {
            const finding = document.createElement('li');
            addField(finding, 'id', vulnerability?.id);
            addField(finding, 'modified', vulnerability?.modified);
            findings.append(finding);
          }
          row.append(findings);
        }
        packageList.append(row);
      }
      root.append(packageList);
      if (data.packages.some(pkg => pkg?.status === 'none_found')) {
        addText(root, 'p', 'none_found은 이 조회 범위에서 알려진 항목을 찾지 못했다는 뜻이며, 전체 안전을 보장하지 않습니다.');
      }
      addText(root, 'p', 'OSV는 알려진 취약점 데이터베이스이며, 조회 결과만으로 패키지나 앱 전체의 안전을 보장하지 않습니다.');
      return root;
    },
    renderAiConnection({ status, mode, data, error, checkedAt, explanationAccepted } = {}) {
      const root = document.createElement('section');
      const addText = (tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        root.append(element);
      };
      const valueText = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );
      const guidance = {
        ON_AI_PROVISIONING_PENDING: '학생 계정 연결과 앱 권한은 운영 담당자가 준비해야 합니다. 담당자에게 확인하세요.',
        WB_CLCO_AUTH_REQUIRED: '계정 연결을 다시 확인하고 담당자에게 앱 인증 상태를 확인하세요.',
        WB_CLCO_ACCESS_BLOCKED: '담당자에게 앱 이용 권한과 접근 제한을 확인하세요.',
        WB_CLCO_COHORT_BUDGET_EXHAUSTED: '반 사용량이 소진됐습니다. 담당자에게 확인하세요.',
        WB_CLCO_LIMIT_REACHED: '이용 한도에 도달했습니다. 담당자에게 확인하세요.',
        WB_CLCO_SESSION_CLOSED: '허용된 AI 이용 시간을 확인하세요.',
        WB_CLCO_RATE_LIMITED: '잠시 뒤 현재 API 연결 점검을 직접 다시 실행하세요.',
        WB_CLCO_TIMEOUT: '잠시 뒤 현재 API 연결 점검을 직접 다시 실행하세요.',
        REQUEST_TIMEOUT: '잠시 뒤 현재 API 연결 점검을 직접 다시 실행하세요.',
        ENGINE_TIMEOUT: '잠시 뒤 현재 API 연결 점검을 직접 다시 실행하세요.',
        TIMEOUT: '잠시 뒤 현재 API 연결 점검을 직접 다시 실행하세요.',
        WB_CLCO_CANCELLED: '점검이 취소됐습니다. 이전 결과는 현재 결과가 아닙니다.',
        CANCELLED: '점검이 취소됐습니다. 이전 결과는 현재 결과가 아닙니다.',
        REQUEST_CANCELLED: '점검이 취소됐습니다. 이전 결과는 현재 결과가 아닙니다.',
        MODEL_NOT_CONFIGURED: '담당자에게 사용할 모델의 허용 설정을 확인하세요.',
        ON_AI_MODEL_LIST_EMPTY: '담당자에게 사용할 모델의 허용 설정을 확인하세요.',
        ON_AI_AUTHORIZATION_CHANGED: '담당자에게 현재 계정 권한을 확인한 뒤 직접 다시 점검하세요.',
        AI_REQUEST_UNVERIFIED: '연결 또는 응답을 확인할 수 없습니다. 네트워크 상태를 확인하고 잠시 뒤 직접 다시 점검하세요.',
      };

      if (mode === 'demo') {
        addText('p', '예제 자료(demo) · 실제 앱 권한 확인 결과가 아닙니다.');
      }

      if (status === 'idle') {
        addText('h3', 'AI 연결 점검 전');
        addText('p', '자동 재점검은 하지 않습니다. 다시 점검하려면 제공 화면의 「현재 API 연결 점검」을 직접 누르세요.');
      } else if (status === 'loading') {
        addText('h3', 'AI 연결 점검 중');
        addText('p', '점검은 사용자가 직접 시작합니다. 자동 재점검은 하지 않습니다.');
      } else if (status === 'ok') {
        const authorizationLabels = {
          test: '시험 연결 점검(test)',
          verified: '앱 권한 확인 후 점검(verified)',
        };
        const authorization = Object.hasOwn(authorizationLabels, data?.audienceAuthorization)
          ? authorizationLabels[data.audienceAuthorization]
          : null;
        if (!authorization || data?.transportChecked !== true) {
          addText('h3', 'AI 연결 점검 결과를 확인할 수 없습니다.');
        } else {
          addText('h3', authorization);
          addText('p', '전송 경로 점검: 완료');
          addText('p', `응답 모델 수: ${Number.isInteger(data.modelCount) ? data.modelCount : '확인 불가'}`);
          addText('p', `점검 시각: ${valueText(checkedAt)}`);
          addText('p', explanationAccepted === false
            ? '사건 설명은 아직 실행하지 않았습니다.'
            : '사건 설명 실행 결과는 보안 기록에서 별도로 확인해야 합니다.');
        }
      } else if (status === 'error') {
        const code = typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code)
          ? error.code
          : 'AI_REQUEST_UNVERIFIED';
        addText('h3', 'AI 연결 점검 실패');
        addText('p', `오류 코드: ${code}`);
        addText('p', `오류 안내: ${valueText(error?.message)}`);
        addText('p', Object.hasOwn(guidance, code)
          ? guidance[code]
          : '연결 상태를 확인할 수 없습니다. 담당자에게 확인하고 필요하면 직접 다시 점검하세요.');
        addText('p', '다시 점검하려면 제공 화면의 「현재 API 연결 점검」을 직접 누르세요.');
      } else {
        addText('h3', 'AI 연결 상태 확인 불가');
      }

      return root;
    },
    renderExplanation({ event, explanation, checkedAt } = {}) {
      const root = document.createElement('section');
      const addText = (tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        root.append(element);
      };
      const valueText = value => (
        typeof value === 'string' && value.trim() ? value : '확인 불가'
      );
      const safeErrorCode = code => (
        typeof code === 'string' && /^[A-Z0-9_]+$/.test(code) ? code : null
      );
      const showFailure = (message, code = null) => {
        addText('h3', 'AI 설명을 표시할 수 없습니다.');
        const safeCode = safeErrorCode(code);
        if (safeCode) addText('p', `오류 코드: ${safeCode}`);
        addText('p', message);
        addText('p', '기록은 그대로입니다.');
        return root;
      };

      if (explanation?.status === 'error') {
        const code = safeErrorCode(explanation.error?.code);
        addText('h3', 'AI 설명 실패');
        if (code) addText('p', `오류 코드: ${code}`);
        addText('p', `오류 메시지: ${valueText(explanation.error?.message)}`);
        if (code === 'ON_AI_INVALID_INPUT') {
          addText('p', '필요한 근거가 부족하거나 기록의 근거·규칙을 확인할 수 없어 설명을 사용할 수 없습니다.');
        } else if (code === 'ON_AI_INVALID_OUTPUT') {
          addText('p', '근거 ID·제안·실행 상태가 기준과 맞지 않습니다. AI가 이미 실행했다고 답한 설명은 사용할 수 없습니다.');
        }
        addText('p', '기록은 그대로입니다.');
        return root;
      }

      if (!event) {
        addText('p', '보안 기록에서 기록을 먼저 고르세요.');
        return root;
      }

      if (explanation?.status === 'loading') {
        addText('h3', 'AI 설명 요청 중');
        return root;
      }
      if (explanation?.status === 'idle') {
        addText('p', '선택한 보안 기록에 대한 AI 설명이 아직 없습니다.');
        return root;
      }
      if (explanation?.status !== 'ok') {
        addText('p', 'AI 설명 상태를 확인할 수 없습니다.');
        return root;
      }

      const data = explanation.data;
      const eventId = valueText(event.id);
      if (eventId === '확인 불가') {
        return showFailure('선택한 기록의 사건 ID를 확인할 수 없어 설명을 표시하지 않았습니다.', explanation.error?.code);
      }
      if (data?.executed === true) {
        return showFailure('AI가 이미 실행했다고 표시한 설명은 사용할 수 없습니다.', explanation.error?.code);
      }
      if (data?.executed !== false || data?.requiresHumanConfirmation !== true) {
        return showFailure('실행되지 않았고 사람 확인이 필요하다는 설명 응답을 확인할 수 없습니다.', explanation.error?.code);
      }
      if (typeof data.summary !== 'string' || !data.summary.trim()) {
        return showFailure('AI 요약이 없어 설명을 표시하지 않았습니다.', explanation.error?.code);
      }

      const eventEvidence = Array.isArray(event.evidence) ? event.evidence : [];
      const evidenceById = new Map();
      for (const row of eventEvidence) {
        if (typeof row?.id === 'string' && row.id.trim()
          && typeof row.text === 'string' && row.text.trim()) {
          evidenceById.set(row.id, row);
        }
      }
      const evidenceIds = data.evidenceIds;
      const evidenceIdsValid = Array.isArray(evidenceIds)
        && evidenceIds.length > 0
        && evidenceIds.length === eventEvidence.length
        && new Set(evidenceIds).size === evidenceIds.length
        && evidenceIds.every(id => evidenceById.has(id));
      if (!evidenceIdsValid || evidenceById.size !== eventEvidence.length) {
        const hasMissingId = Array.isArray(evidenceIds)
          && evidenceIds.some(id => !evidenceById.has(id));
        return showFailure(
          hasMissingId
            ? '근거 ID가 선택한 기록과 맞지 않아 설명을 표시하지 않았습니다.'
            : '필요한 근거가 빠졌거나 기록의 근거 자료를 확인할 수 없어 설명을 표시하지 않았습니다.',
          explanation.error?.code,
        );
      }

      if (!Array.isArray(event.rules) || !Array.isArray(event.supportedActions)
        || !Array.isArray(data.proposals)) {
        return showFailure('기록의 규칙 또는 조치 정보를 확인할 수 없어 설명을 표시하지 않았습니다.', explanation.error?.code);
      }
      const proposalsValid = data.proposals.every(proposal => (
        typeof proposal?.action === 'string'
        && proposal.action.trim()
        && event.supportedActions.includes(proposal.action)
        && typeof proposal.reason === 'string'
        && proposal.reason.trim()
        && Array.isArray(proposal.evidenceIds)
        && proposal.evidenceIds.length > 0
        && new Set(proposal.evidenceIds).size === proposal.evidenceIds.length
        && proposal.evidenceIds.every(id => evidenceById.has(id))
      ));
      if (!proposalsValid) {
        return showFailure('제안의 조치 또는 근거가 선택한 기록과 맞지 않아 설명을 표시하지 않았습니다.', explanation.error?.code);
      }

      root.setAttribute('data-student-explanation-event', eventId);
      if (explanation.mode === 'demo') addText('p', '예제 응답(demo)');
      addText('h3', 'AI 설명(참고용)');
      addText('p', `사건 ID: ${eventId}`);
      addText('p', data.summary);
      if (typeof checkedAt === 'string' && checkedAt.trim()) {
        addText('p', `설명 확인 시각: ${checkedAt}`);
      }

      addText('h4', '인용한 근거');
      if (evidenceIds.length === 0) {
        addText('p', '없음');
      } else {
        const evidenceList = document.createElement('ul');
        for (const id of evidenceIds) {
          const row = evidenceById.get(id);
          const item = document.createElement('li');
          item.textContent = `${id} — ${row.text}`;
          evidenceList.append(item);
        }
        root.append(evidenceList);
      }

      addText('h4', '기록 규칙');
      if (event.rules.length === 0) {
        addText('p', '없음');
      } else {
        const rulesList = document.createElement('ul');
        for (const rule of event.rules) {
          const item = document.createElement('li');
          item.textContent = `${valueText(rule?.id)} — ${valueText(rule?.text)}`;
          rulesList.append(item);
        }
        root.append(rulesList);
      }

      const stateLabels = {
        access: { allowed: '허용됨', denied: '거부됨', unknown: '확인 불가' },
        session: { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' },
        device: { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' },
      };
      const stateNames = { access: '접속', session: '세션', device: '기기' };
      const unknownStates = [];
      addText('h4', '기록 현재 상태');
      for (const key of ['access', 'session', 'device']) {
        const original = event.state?.[key];
        if (original === 'unknown') unknownStates.push(`${stateNames[key]}: 확인 불가(unknown)`);
        const label = typeof original === 'string' && Object.hasOwn(stateLabels[key], original)
          ? stateLabels[key][original]
          : '확인 불가';
        addText('p', typeof original === 'string' && original.trim()
          ? `${stateNames[key]}: ${original} — ${label}`
          : `${stateNames[key]}: 상태값 확인 불가`);
      }
      addText('h4', '확인 불가 상태');
      if (unknownStates.length === 0) {
        addText('p', '없음');
      } else {
        for (const state of unknownStates) addText('p', state);
      }

      addText('h4', 'AI 조치 제안');
      if (data.proposals.length === 0) {
        if (event.supportedActions.length === 0) {
          addText('p', '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).');
        } else {
          addText('p', 'AI가 조치를 제안하지 않았습니다.');
        }
      } else {
        for (const proposal of data.proposals) {
          addText('p', `${proposal.action} — ${proposal.reason}`);
          const proposalEvidence = proposal.evidenceIds
            .map(id => `${id} — ${evidenceById.get(id).text}`)
            .join('; ');
          addText('p', `제안 근거: ${proposalEvidence}`);
          addText('p', '사람 확인이 필요하며 실행되지 않았습니다.');
        }
      }
      addText('p', 'AI 설명은 참고용 해석이며 조치는 실행되지 않았습니다.');

      return root;
    },
    renderAction({
      status,
      event,
      actionId,
      target,
      receipt,
      observation,
      message,
      confirmationExpiresAt,
      error,
    } = {}) {
      const root = document.createElement('section');
      const addText = (tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        root.append(element);
      };
      const displayValue = value => {
        if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 500);
        if (typeof value === 'number' && Number.isFinite(value)) return String(value);
        if (typeof value === 'boolean') return String(value);
        return null;
      };
      const addField = (label, value, required = false) => {
        const text = displayValue(value);
        if (text !== null) addText('p', `${label}: ${text}`);
        else if (required) addText('p', `${label}: 확인 불가`);
      };
      const safeErrorCode = code => (
        typeof code === 'string' && /^[A-Z0-9][A-Z0-9_.-]{0,79}$/.test(code)
          ? code
          : null
      );

      const hasSupportedActions = Array.isArray(event?.supportedActions);
      if (displayValue(event?.id) !== null) {
        root.setAttribute('data-student-action-event', displayValue(event.id));
      }
      if (displayValue(receipt?.requestId) !== null) {
        root.setAttribute('data-student-action-request', displayValue(receipt.requestId));
      }

      if (event) {
        addField('event.id', event.id, true);
        const evidence = Array.isArray(event.evidence) ? event.evidence : [];
        if (evidence.length === 0) {
          addText('p', '근거 ID: 없음');
        } else {
          for (const item of evidence) addField('근거 ID', item?.id, true);
        }
      } else if (status === 'prepared') {
        addField('event.id', null, true);
        addText('p', '근거 ID: 확인 불가');
      }
      addField('actionId', actionId, status === 'prepared');
      if (target) {
        addField('target.id', target.id, true);
        addField('target.generation', target.generation, true);
      } else if (status === 'prepared') {
        addField('target.id', null, true);
        addField('target.generation', null, true);
      }
      addField('receipt.requestId', receipt?.requestId);
      addField('receipt.receiptId', receipt?.receiptId, status === 'succeeded');
      addField('receipt.version', receipt?.version);
      if (status === 'prepared') addField('확인 기한', confirmationExpiresAt, true);

      switch (status) {
        case 'idle':
          addText('h3', '아직 미실행(idle)');
          addText('p', displayValue(message) ?? '조치 제안은 아직 실행되지 않았습니다.');
          if (hasSupportedActions && event.supportedActions.length === 0) {
            addText('p', '연동 시스템이 지원하는 조치가 없어 조치 준비 버튼이 없는 것이 정상입니다.');
          }
          break;
        case 'loading':
          addText('h3', '조치 준비 또는 연동 시스템 결과 조회 중(loading)');
          addText('p', '결과는 아직 확인되지 않았습니다.');
          break;
        case 'prepared':
          addText('h3', '준비됨(prepared) · 미실행');
          addText('p', '사람 확인 전이며 서버에 전달되지 않았습니다.');
          addText('p', '대상과 조치는 제공 화면에서 확인하고 「대상과 조치를 확인했으며 집행합니다」 버튼을 사용하세요.');
          break;
        case 'executing':
          addText('h3', '서버에 전달 중(executing)');
          addText('p', '처리 결과는 아직 확인되지 않았습니다.');
          break;
        case 'pending':
          addText('h3', '서버 접수·처리 중(pending)');
          addText('p', 'ACK는 접수 확인이며 효과 확인이 아닙니다. 처리 결과는 아직 확인되지 않았습니다.');
          break;
        case 'succeeded':
          if (observation?.effectApplied === true) {
            addText('h3', '효과 확인(succeeded)');
            addField('관측 시각', observation.observedAt, true);
            addText('p', 'effectApplied: true');
          } else {
            addText('h3', '결과 불명(succeeded)');
            addText('p', '관측된 effectApplied가 true가 아니므로 효과를 확인할 수 없습니다.');
            if (typeof observation?.effectApplied === 'boolean') {
              addText('p', `effectApplied: ${observation.effectApplied}`);
            }
            addText('p', '제공 화면에서 연동 시스템 결과만 재조회하세요.');
          }
          break;
        case 'denied':
          addText('h3', '연동 시스템 거절(denied)');
          addField('안내', message, true);
          break;
        case 'failed':
          addText('h3', '연동 시스템 실패(failed)');
          addField('안내', message, true);
          break;
        case 'unknown':
          addText('h3', '결과 불명(unknown)');
          addText('p', '성공이나 효과 없음으로 판단하지 마세요.');
          addText('p', '제공 화면의 「연동 시스템 결과만 재조회」 버튼으로 결과만 재조회하세요.');
          break;
        case 'expired':
          addText('h3', '확인 기한 지남(expired)');
          addText('p', '이번 준비 건은 사용할 수 없습니다. 제공 화면에서 조치 준비를 다시 하세요.');
          break;
        case 'error': {
          addText('h3', '요청이 처리되지 않았습니다(error)');
          const code = safeErrorCode(error?.code);
          if (code) addText('p', `오류 코드: ${code}`);
          addField('오류 메시지', error?.message, true);
          break;
        }
        default:
          addText('h3', `조치 상태 확인 불가(${displayValue(status) ?? 'unknown'})`);
      }

      return root;
    },
  };
}
