// Nội dung form khảo sát. Sửa chữ ở đây, không cần động vào app.js.

export const TITLE = 'Khảo sát thói quen xem video ngắn và khả năng tập trung của học sinh THPT Chuyên Lương Thế Vinh';

export const INTRO = {
  greeting:
    'Chào bạn! Đây là khảo sát của nhóm nghiên cứu học sinh trường THPT Chuyên Lương Thế Vinh về thói quen xem video ngắn (TikTok, Reels, YouTube Shorts…) và khả năng tập trung. Khảo sát gồm 3 phần, mất khoảng 12–15 phút. Bạn nên làm một lần cho xong, không tạm dừng giữa chừng.',
  bullets: [
    'Hoàn toàn ẩn danh, không thu thập tên, lớp hay email.',
    'Kết quả chỉ dùng cho nghiên cứu, không ảnh hưởng đến điểm số hay đánh giá của bạn.',
    'Ảnh Screen Time chỉ dùng để đối chiếu số liệu và sẽ được xóa sau khi nhập số liệu.',
    'Bạn có thể dừng bất cứ lúc nào.',
    'Hãy trả lời trung thực. Riêng Phần 3 là bài đọc hiểu: hãy đọc như bình thường, không tra cứu, không trao đổi với bạn khác.',
  ],
  consent: 'Tôi đồng ý tham gia khảo sát (bắt buộc để tiếp tục)',
};

export const OPT_DURATION = ['Dưới 30 phút', '30 phút–1 giờ', '1–2 giờ', '2–3 giờ', '3–4 giờ', 'Trên 4 giờ'];
export const GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'];
export const PART0 = [
  { id: 'grade', no: '', type: 'single', text: 'Bạn đang học khối lớp nào?', options: GRADES },
];

// ---------- Phần 1 ----------
export const APPS = [
  'TikTok',
  'YouTube (gồm cả Shorts)',
  'Facebook (gồm cả Reels)',
  'Instagram (gồm cả Reels)',
  'Ứng dụng có video ngắn khác',
];

export const PART1 = [
  { id: 'q1_platform', no: 'Câu 1', type: 'multi', text: 'Nền tảng video ngắn bạn xem nhiều nhất',
    options: ['TikTok', 'YouTube Shorts', 'Facebook Reels', 'Instagram Reels', 'Khác', 'Tôi không xem video ngắn'] },
  { id: 'q2_weekday_hours', no: 'Câu 2', type: 'single', text: 'Số giờ xem video ngắn ngày đi học (trung bình)', options: OPT_DURATION },
  { id: 'q3_weekend_hours', no: 'Câu 3', type: 'single', text: 'Số giờ xem video ngắn ngày cuối tuần/nghỉ (trung bình)', options: OPT_DURATION },
  { id: 'q4_time_slots', no: 'Câu 4', type: 'multi', text: 'Khung giờ thường xem', hint: 'Chọn tất cả đáp án phù hợp.',
    options: ['Sáng trước giờ học', 'Giờ ra chơi/giữa buổi', 'Chiều sau khi tan học', 'Tối trong lúc học bài', 'Tối sau khi học xong', 'Ngay trước khi ngủ', 'Sau khi đã nằm trên giường'] },
  { id: 'q5_during_study', no: 'Câu 5', type: 'single', text: 'Bạn có xem video ngắn trong lúc đang học bài không?',
    options: ['Không bao giờ', 'Hiếm khi', 'Thỉnh thoảng', 'Thường xuyên', 'Luôn luôn'] },
  { id: 'q7_overtime', no: 'Câu 6', type: 'single', text: 'Khi mở để xem một video, bạn thường dừng lại sau bao lâu so với dự định?',
    options: ['Đúng dự định', 'Lố 5–15 phút', 'Lố 15–30 phút', 'Lố trên 30 phút'] },
  { id: 'q8_purposes', no: 'Câu 7', type: 'multi', max: 3, text: 'Bạn xem video ngắn chủ yếu để', hint: 'Chọn tối đa 3 đáp án.',
    options: ['Giải trí', 'Giải tỏa căng thẳng', 'Cập nhật xu hướng', 'Học tập, tìm kiến thức', 'Thói quen, rảnh là mở', 'Bạn bè cùng xem', 'Khác'] },
  { id: 'q9_app_durations_json', no: 'Câu 8', type: 'apps',
    text: 'Trung bình mỗi ngày trong 7 ngày gần nhất, bạn dùng các ứng dụng sau trong bao lâu?',
    hint: 'Hãy mở <b>Screen Time</b> (iPhone) hoặc <b>Digital Wellbeing</b> (Android) để xem số liệu chính xác rồi điền (xem hướng dẫn bên dưới). Ô nào không dùng thì để trống hoặc nhập <b>0</b>.' },
  { id: 'q10_proof', no: 'Câu 9', type: 'proof', text: 'Ảnh chụp Screen Time / Digital Wellbeing (để đối chiếu số liệu tự khai)' },
];

export const PROOF_REASONS = ['Không có tính năng này', 'Đã tắt', 'Quên thiết bị', 'Khác'];

// Hướng dẫn xem thời gian sử dụng (hiện trong Câu 8)
export const GUIDE = {
  ios: {
    label: 'iPhone (iOS)',
    img: '/screen-time-ios.jpg',
    alt: 'Ba màn hình minh họa: Cài đặt, Screen Time, và chế độ xem Tuần của Screen Time trên iPhone',
    steps: [
      'Mở <b>Cài đặt (Settings)</b>.',
      'Chọn <b>Thời gian sử dụng (Screen Time)</b>.',
      'Chọn <b>Xem tất cả hoạt động ứng dụng và trang web (See All App &amp; Website Activity)</b>.',
      'Chuyển sang chế độ xem <b>Tuần (Week)</b>.',
      'Tìm thời gian sử dụng TikTok, Facebook, YouTube và các ứng dụng có video ngắn.',
    ],
  },
  android: {
    label: 'Android',
    img: '/digital-wellbeing-android.jpg',
    alt: 'Hai màn hình minh họa: Digital Wellbeing với biểu tượng biểu đồ, và Báo cáo tuần (Weekly report) trên Android',
    steps: [
      'Mở <b>Cài đặt (Settings)</b>.',
      'Tìm mục <b>Sức khỏe kỹ thuật số (Digital Wellbeing)</b>.',
      'Chọn <b>biểu đồ thời gian sử dụng</b> (biểu tượng cột ở góc trên bên phải).',
      'Xem thời gian sử dụng từng ứng dụng và lịch sử theo ngày hoặc tuần nếu thiết bị hỗ trợ.',
      'Ghi nhận số liệu của TikTok, Facebook, YouTube và các ứng dụng có video ngắn.',
    ],
  },
  notes: [
    'Danh sách ứng dụng thường hiển thị <b>tổng thời gian cả tuần</b>. Hãy chọn đúng ô bên dưới cho số bạn nhập.',
    'Nếu tuần này chưa đủ 7 ngày, bấm mũi tên ‹ để xem tuần trước.',
    'Không thấy ứng dụng trong danh sách thì để trống. Tên menu có thể khác nhau tùy hãng máy.',
  ],
};

// ---------- Phần 2 ----------
export const SCALE_LEGEND = ['Hoàn toàn không đúng', 'Ít đúng', 'Bình thường', 'Khá đúng', 'Hoàn toàn đúng'];

export const SCALES = [
  { code: 'TT', title: '2A. Tập trung khi học', items: [
    { id: 'tt1', text: 'Tôi có thể học liên tục 30 phút mà không kiểm tra điện thoại.' },
    { id: 'tt2', text: 'Tôi dễ bị phân tâm khi làm bài tập.', reverse: true },
    { id: 'tt3', text: 'Khi đọc tài liệu dài, tôi thường phải đọc lại vì không nắm ý.', reverse: true },
    { id: 'tt4', text: 'Tôi ngồi vào bàn học nhưng mất nhiều thời gian mới vào được trạng thái học.', reverse: true },
    { id: 'tt5', text: 'Tôi có thể đọc một bài viết/chương sách dài mà không thấy chán.' },
  ] },
  { code: 'LV', title: '2B. Lướt vô thức', items: [
    { id: 'lv1', text: 'Nhiều lần tôi mở video ngắn mà không có chủ đích.' },
    { id: 'lv3', text: 'Tôi thấy khó dừng lại khi đang xem.' },
    { id: 'lv4', text: 'Khi không được xem, tôi thấy bứt rứt hoặc thiếu thứ gì đó.' },
    { id: 'lv5', text: 'Tôi đã từng cố giảm thời gian xem nhưng không thành công.' },
  ] },
  { code: 'GN', title: '2C. Giấc ngủ và sức khỏe', items: [
    { id: 'gn1', text: 'Tôi thường đi ngủ muộn hơn dự định vì xem video.' },
    { id: 'gn2', text: 'Tôi thấy mệt, buồn ngủ vào ban ngày.' },
    { id: 'gn3', text: 'Tôi ngủ đủ giấc vào ngày đi học.', reverse: true },
  ] },
];

// ---------- Phần 3 cũ (Nhận thức và mong muốn, N1–N5): đã bỏ khỏi form ----------
// Chỉ dùng cho trang thống kê, để vẫn xem được các phiếu cũ.
export const LEGACY_PART3 = [
  { id: 'n1_impact_perception', no: 'N1', type: 'single', text: 'Bạn có cho rằng video ngắn ảnh hưởng đến việc học của mình?',
    options: ['Tích cực rõ rệt', 'Hơi tích cực', 'Không ảnh hưởng', 'Hơi tiêu cực', 'Tiêu cực rõ rệt'] },
  { id: 'n2_tried_reduce', no: 'N2', type: 'single', text: 'Bạn đã từng thử giảm thời gian xem chưa?',
    options: ['Chưa', 'Đã thử nhưng không hiệu quả', 'Đã thử và hiệu quả một phần', 'Đã thử và hiệu quả'] },
  { id: 'n3_methods_used', no: 'N3', type: 'multi', text: 'Bạn đã áp dụng cách nào?', hint: 'Chọn tất cả đáp án phù hợp.',
    options: ['Hẹn giờ/giới hạn trong ứng dụng', 'Xóa ứng dụng', 'Để điện thoại xa chỗ học', 'Chế độ không làm phiền', 'Nhờ bạn bè/gia đình nhắc', 'Chưa làm gì'] },
  { id: 'n4_solutions_willing', no: 'N4', type: 'multi', max: 3, text: 'Giải pháp bạn sẵn sàng thử', hint: 'Chọn tối đa 3 đáp án.',
    options: ['Hạn chế sử dụng điện thoại trong giờ học', 'Tăng thời gian tham gia các hoạt động không sử dụng thiết bị điện tử', 'Tổ chức hoạt động đọc sách và chia sẻ sách', 'Workshop quản lý thời gian', 'Tắt thông báo hoặc hạn chế sử dụng điện thoại khi học', 'Học hỏi kinh nghiệm học tập và sử dụng mạng xã hội hợp lý từ anh chị / thầy cô', 'Khác'] },
  { id: 'n5_open_feedback', no: 'N5', type: 'text', optional: true,
    text: 'Điều bạn muốn nhà trường hoặc bạn bè biết về chuyện xem video ngắn và việc học là gì?', hint: 'Không bắt buộc.' },
];

// ---------- Phần 3. Bài đọc hiểu ----------

export const READING = {
  prep: {
    title: 'Trước khi đọc, hãy chuẩn bị:',
    items: [
      'Tìm một nơi yên tĩnh, ít người qua lại để làm phần này.',
      'Tắt thông báo điện thoại (hoặc bật chế độ im lặng) và để điện thoại xa tầm tay.',
      'Tắt nhạc, video và đóng các ứng dụng, tab khác không cần thiết.',
    ],
  },
  title: 'Tập trung: tài năng bẩm sinh hay kỹ năng rèn luyện?',
  intro:
    'Bạn sẽ đọc một đoạn văn khoảng 500 chữ, sau đó trả lời 4 câu hỏi mà không được xem lại đoạn văn. Hãy đọc với tốc độ tự nhiên, không dùng công cụ tra cứu và không chụp màn hình.',
  paragraphs: [
    'Người ta thường nói về sự tập trung như thể đó là một món quà trời cho: có người sinh ra đã biết ngồi yên hàng giờ bên trang sách, còn người khác thì mãi mãi hay phân tâm. Quan niệm ấy tiện lợi, vì nó cho phép ta đổ lỗi cho bản thân hoặc cho số phận. Nhưng thực tế cho thấy tập trung gần với một kỹ năng hơn là một phẩm chất bẩm sinh, và như mọi kỹ năng, nó có thể được rèn luyện hoặc bị bỏ phế.',
    'Trước hết, tập trung không phải là việc dồn toàn bộ ý chí vào một điều trong thời gian dài, mà là khả năng quay trở lại với điều cần làm sau mỗi lần bị cuốn đi. Ngay cả người giỏi nhất cũng bị phân tâm hàng chục lần trong một buổi học. Điểm khác biệt nằm ở chỗ họ nhận ra sự xao nhãng nhanh hơn và kéo bản thân về nhanh hơn. Hiểu như vậy, ta sẽ bớt tự trách mình mỗi khi lơ đãng, đồng thời biết rằng điều cần tập luyện chính là động tác quay lại ấy.',
    'Thứ hai, sự tập trung phụ thuộc rất nhiều vào môi trường và thói quen xung quanh. Một chiếc điện thoại úp mặt xuống bàn vẫn có thể ăn mòn sự chú ý, bởi não bộ phải tốn công kiềm chế ý muốn cầm lên xem. Khi cứ vài phút lại chuyển sang một việc khác, ta không chỉ mất thời gian mà còn mất cả dòng suy nghĩ đang dang dở, và để lấy lại nó cần nhiều công sức hơn ta tưởng. Vì vậy, thay vì trông chờ vào ý chí, người khôn ngoan sẽ thiết kế môi trường để việc tập trung trở nên dễ dàng: cất điện thoại sang phòng khác, đặt giờ học rõ ràng, chia công việc thành những phần nhỏ có thể hoàn thành.',
    'Có người cho rằng thế giới hiện đại đòi hỏi ta làm nhiều việc cùng lúc, nên khả năng tập trung sâu vào một việc đã trở nên lỗi thời. Ý kiến này nhầm lẫn giữa bận rộn và hiệu quả. Những việc đòi hỏi tư duy phức tạp, như giải một bài toán khó, viết một bài luận hay hiểu một khái niệm mới, đều cần sự chú ý liên tục và sâu sắc. Khi dàn trải sự chú ý, ta có thể làm được nhiều việc, nhưng mỗi việc đều dở dang và nông cạn. Chính vì thông tin quanh ta ngày càng dồi dào, khả năng chọn lọc và dừng lại lâu với một điều đáng giá mới trở nên quý hiếm.',
    'Tóm lại, tập trung không phải là đặc quyền của một số ít người mà là năng lực mà ai cũng có thể xây dựng bằng việc hiểu đúng bản chất của nó, chăm chút môi trường sống và kiên trì luyện tập.',
  ],
};

export const READING_WORDS = READING.paragraphs.join(' ').split(/\s+/).length; // 493

// correct: chỉ số đáp án đúng (0 = A, 1 = B, 2 = C, 3 = D)
export const READING_QS = [
  { id: 'reading_q1_answer', no: 'Câu 1', correct: 2,
    text: 'Theo tác giả, vì sao quan niệm "tập trung là món quà trời cho" lại tiện lợi?',
    options: ['Nó giúp người kém tập trung có thêm động lực cố gắng hơn',
      'Nó được nhiều nghiên cứu khoa học chứng minh là đúng',
      'Nó cho ta cớ để đổ lỗi cho bản thân hoặc cho số phận',
      'Nó giúp người học tìm ra cách rèn luyện hợp với mình'] },
  { id: 'reading_q2_answer', no: 'Câu 2', correct: 0,
    text: 'Theo tác giả, người tập trung tốt khác người kém tập trung ở điểm nào?',
    options: ['Họ nhận ra mình xao nhãng và kéo sự chú ý về nhanh hơn',
      'Họ hầu như không bị phân tâm trong suốt cả buổi học dài',
      'Họ có thể ngồi học liên tục nhiều giờ mà không nghỉ ngơi',
      'Họ biết cách tránh xa điện thoại và mọi thứ gây xao nhãng'] },
  { id: 'reading_q3_answer', no: 'Câu 3', correct: 3,
    text: 'Tác giả nhắc đến chiếc điện thoại úp mặt xuống bàn để cho thấy điều gì?',
    options: ['Tiếng thông báo vẫn làm người học giật mình dù úp xuống',
      'Chỉ cần thấy điện thoại là người học mất hết ý chí học',
      'Người học nên úp điện thoại xuống bàn thay vì cất đi chỗ khác',
      'Việc cố nén ý muốn xem điện thoại cũng tiêu tốn sức chú ý'] },
  { id: 'reading_q4_answer', no: 'Câu 4', correct: 1,
    text: 'Vì sao tác giả cho rằng ý kiến "phải làm nhiều việc cùng lúc nên tập trung sâu đã lỗi thời" là nhầm lẫn giữa bận rộn và hiệu quả?',
    options: ['Vì thực tế hiện nay không ai còn phải làm nhiều việc một lúc',
      'Vì việc khó cần chú ý liên tục, dàn trải thì việc nào cũng nông',
      'Vì làm nhiều việc cùng lúc chỉ gây hại cho người còn nhỏ tuổi',
      'Vì người làm nhiều việc cùng lúc thường mất nhiều thời gian hơn hẳn'] },
];

export const DG = [
  { id: 'dg4_prior_knowledge', no: 'Câu cuối', type: 'single', text: 'Tôi đã đọc bài này trước đây hoặc biết nội dung:', options: ['Có', 'Không'] },
];

// ---------- Câu hỏi đã bỏ khỏi form ----------
// Chỉ dùng cho trang thống kê, để vẫn xem được các phiếu cũ đã trả lời những câu này.
// Form khảo sát không hiện các câu này nữa.
export const LEGACY_Q6 =
  { id: 'q6_open_count', no: 'Câu 6 (cũ)', type: 'single', text: 'Số lần mở ứng dụng video ngắn mỗi ngày',
    options: ['1–3', '4–7', '8–15', 'Trên 15', 'Không biết'] };
// Phần 4A cũ (môi trường làm bài đọc), mã cột m1–m8 trong cơ sở dữ liệu
export const LEGACY_ENV = [
  { id: 'm1', no: 'M1', type: 'single', text: 'Bạn đang ở đâu?',
    options: ['Phòng riêng ở nhà', 'Phòng chung/khu vực chung ở nhà', 'Lớp học/trường', 'Thư viện/quán cà phê', 'Đang di chuyển/ngoài trời', 'Khác'] },
  { id: 'm2', no: 'M2', type: 'single', text: 'Mức ồn xung quanh', options: ['Yên tĩnh', 'Hơi ồn', 'Khá ồn'] },
  { id: 'm3', no: 'M3', type: 'single', text: 'Có người xung quanh nói chuyện hoặc đi lại gần bạn không?', options: ['Không', 'Thỉnh thoảng', 'Thường xuyên'] },
  { id: 'm4', no: 'M4', type: 'single', text: 'Thiết bị đang dùng để làm khảo sát', options: ['Điện thoại', 'Máy tính bảng', 'Laptop/máy tính để bàn'] },
  { id: 'm5', no: 'M5', type: 'single', text: 'Thông báo điện thoại lúc này', options: ['Đã tắt/im lặng', 'Vẫn bật nhưng để xa', 'Vẫn bật và để gần tay'] },
  { id: 'm6', no: 'M6', type: 'single', text: 'Bạn có đang bật nhạc, video hoặc ứng dụng khác song song không?',
    options: ['Không', 'Có nhạc/âm thanh nền', 'Có video/ứng dụng khác đang mở'] },
  { id: 'm7', no: 'M7', type: 'single', text: 'Thời điểm hiện tại', options: ['Sáng', 'Trưa/đầu giờ chiều', 'Chiều', 'Tối', 'Khuya (sau 22h)'] },
  { id: 'm8', no: 'M8', type: 'single', text: 'Bạn đã ngủ đủ đêm qua chưa?', options: ['Đủ', 'Hơi thiếu', 'Thiếu nhiều'] },
];

// Câu dạng thang 1–5 đã bỏ (gn4, thang CX, DG1, DG3). Cột trong cơ sở dữ liệu vẫn còn.
export const LEGACY_LIKERT = [
  { id: 'gn4', text: 'Tôi thấy mắt mỏi hoặc đau đầu sau khi xem điện thoại lâu. (GN4)' },
  { id: 'cx1', text: 'Xem video ngắn xong tôi thấy thoải mái hơn. (CX1)' },
  { id: 'cx2', text: 'Xem video ngắn xong tôi cảm thấy tiếc thời gian. (CX2)' },
  { id: 'cx3', text: 'Tôi thường so sánh bản thân với người khác trên các video. (CX3)' },
  { id: 'dg1_focus_1_5', text: 'Khi đọc bài, mức tập trung của tôi (1 = rất kém, 5 = rất tập trung) (DG1)' },
  { id: 'dg3_difficulty_1_5', text: 'Bài đọc khó ở mức (1 = rất dễ, 5 = rất khó) (DG3)' },
];
export const LEGACY_DG2 =
  { id: 'dg2_distracted_freq', no: 'DG2 (cũ)', type: 'single', text: 'Tôi bị phân tâm nghĩ sang việc khác (điện thoại, tin nhắn…) khi đọc:', options: ['Không', '1–2 lần', 'Nhiều lần'] };

export const THANKS =
  'Cảm ơn bạn đã tham gia! Nếu cảm thấy điện thoại đang ảnh hưởng đến học tập hoặc tâm trạng, bạn nên chia sẻ với thầy cô, phụ huynh hoặc tư vấn học đường.';
