/**
 * 구글 스프레드시트 기반 방명록 백엔드 API (Code.gs)
 */

const SHEET_NAME = '방명록'; // 시트 탭 이름 (없으면 자동 생성됨)

// 시트 가져오기 및 초기 헤더 세팅
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    // 1행 헤더 자동 생성
    sheet.appendRow(['ID', '작성일시', '닉네임', '이모지', '메시지', '공개여부']);
    sheet.getRange('A1:F1').setFontWeight('bold').setBackground('#f3f4f6');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// [GET] 방명록 목록 조회
function doGet(e) {
  try {
    const sheet = getOrCreateSheet();
    const data = sheet.getDataRange().getValues();
    
    // 헤더 제외 데이터가 없는 경우
    if (data.length <= 1) {
      return createJsonResponse({ status: 'success', data: [] });
    }

    const rows = data.slice(1); // 1행(헤더) 제외
    const guestbookList = rows
      .filter(row => row[5] !== 'N') // '공개여부'가 'N'인 항목 숨김 처리 가능
      .map(row => ({
        id: row[0],
        createdAt: row[1],
        nickname: row[2],
        emoji: row[3] || '💬',
        message: row[4]
      }))
      .reverse(); // 최신 글이 위로 오도록 역순 정렬

    return createJsonResponse({ status: 'success', data: guestbookList });
  } catch (error) {
    return createJsonResponse({ status: 'error', message: error.toString() });
  }
}

// [POST] 새 방명록 작성
function doPost(e) {
  try {
    const sheet = getOrCreateSheet();
    // CORS 프리플라이트(OPTIONS) 우회를 위해 text/plain으로 받은 JSON 파싱
    const payload = JSON.parse(e.postData.contents);
    
    const nickname = (payload.nickname || '').trim().slice(0, 20);
    const emoji = payload.emoji || '😊';
    const message = (payload.message || '').trim().slice(0, 500);

    if (!nickname || !message) {
      return createJsonResponse({ status: 'error', message: '닉네임과 내용을 모두 입력해주세요.' });
    }

    const id = Utilities.getUuid().slice(0, 8);
    const now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy.MM.dd HH:mm');

    // 시트에 새 행 추가 (공개여부 기본값 'Y')
    sheet.appendRow([id, now, nickname, emoji, message, 'Y']);

    return createJsonResponse({
      status: 'success',
      data: { id, createdAt: now, nickname, emoji, message }
    });
  } catch (error) {
    return createJsonResponse({ status: 'error', message: error.toString() });
  }
}

// JSON 응답 헬퍼 함수
function createJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
