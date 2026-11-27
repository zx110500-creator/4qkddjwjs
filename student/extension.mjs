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
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
