function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Portfolio | 소프트웨어학과 개발자')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// 포트폴리오 Contact 폼 데이터 처리 (내 Gmail로 메일 발송)
function sendContactEmail(formData) {
  try {
    const myEmail = Session.getActiveUser().getEmail(); // 배포한 본인 계정 이메일
    const subject = `[포트폴리오 문의] ${formData.name}님으로부터 메시지가 도착했습니다.`;
    const body = `
보낸 사람: ${formData.name}
이메일: ${formData.email}

[메시지 내용]
${formData.message}
    `;
    
    MailApp.sendEmail(myEmail, subject, body);
    return { status: 'success', message: '메시지가 성공적으로 전송되었습니다!' };
  } catch (error) {
    return { status: 'error', message: '전송 중 오류가 발생했습니다: ' + error.toString() };
  }
}
