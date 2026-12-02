import { TrueFalseQuestion } from '../types/geo';

export const TF_QUESTIONS: TrueFalseQuestion[] = [
  {
    id: 'hk1-tf-1',
    order: 1,
    originalLabel: 'Câu 1 (Đúng/Sai)',
    topicId: 1,
    visualTag: 'world-groups',
    passage:
      'Theo trình độ phát triển kinh tế - xã hội, các nước trên thế giới phân chia thành nước phát triển và nước đang phát triển dựa trên các chỉ tiêu chủ yếu là tổng thu nhập quốc gia bình quân đầu người (GNI/người), cơ cấu kinh tế và chỉ số phát triển con người (HDI).',
    statements: [
      {
        key: 'a',
        text: 'Các nước phát triển thường có GNI/người ở mức cao theo phân loại của Ngân hàng Thế giới.',
        isTrue: true,
        explanation:
          'Đúng: Nhóm nước phát triển có nền kinh tế hiện đại nên GNI bình quân đầu người luôn ở mức cao theo phân loại của Ngân hàng Thế giới.'
      },
      {
        key: 'b',
        text: 'Cơ cấu kinh tế có tỉ trọng ngành nông nghiệp, lâm nghiệp và thủy sản chiếm ưu thế là đặc điểm của các nước phát triển.',
        isTrue: false,
        explanation:
          'Sai: Ở các nước phát triển, ngành dịch vụ (khu vực III) chiếm tỉ trọng rất cao (thường trên 70%), còn nông - lâm - thủy sản chiếm tỉ trọng rất thấp.'
      },
      {
        key: 'c',
        text: 'HDI là thước đo tổng hợp phản ánh sự phát triển của con người trên các phương diện: sức khỏe, học vấn và thu nhập.',
        isTrue: true,
        explanation:
          'Đúng: Chỉ số phát triển con người (HDI) được đánh giá trên 3 phương diện cơ bản là sức khỏe, học vấn và thu nhập.'
      },
      {
        key: 'd',
        text: 'Một quốc gia có chỉ số GNI/người cao thì chắc chắn sẽ được xếp vào nhóm nước phát triển.',
        isTrue: false,
        explanation:
          'Sai: Phân loại nước phát triển phải xét đồng thời cả 3 tiêu chí (GNI/người, cơ cấu kinh tế và HDI). Một số nước giàu tài nguyên dầu mỏ có GNI/người cao nhưng cơ cấu kinh tế hoặc HDI chưa đạt chuẩn vẫn thuộc nhóm đang phát triển.'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 1 (Nhóm nước phát triển và đang phát triển)'
  },
  {
    id: 'hk1-tf-2',
    order: 2,
    originalLabel: 'Câu 2 (Đúng/Sai)',
    topicId: 1,
    visualTag: 'world-globalization',
    passage:
      'Các tổ chức quốc tế như Tổ chức Thương mại Thế giới (WTO), Quỹ Tiền tệ Quốc tế (IMF), Ngân hàng Thế giới (WB) đóng vai trò quan trọng trong việc thúc đẩy toàn cầu hóa kinh tế. Đến năm 2024, WTO có 166 thành viên và Việt Nam là thành viên thứ 150 của tổ chức này từ năm 2007.',
    statements: [
      {
        key: 'a',
        text: 'Một trong những mục tiêu chính của WTO là thúc đẩy tăng trưởng thương mại hàng hóa và dịch vụ trên toàn cầu.',
        isTrue: true,
        explanation:
          'Đúng: WTO hướng tới thiết lập hệ thống thương mại đa phương minh bạch, tự do và thúc đẩy tăng trưởng thương mại hàng hóa, dịch vụ toàn cầu.'
      },
      {
        key: 'b',
        text: 'Quỹ Tiền tệ Quốc tế (IMF) đóng vai trò duy trì sự ổn định của hệ thống tiền tệ và hỗ trợ tài chính cho các thành viên.',
        isTrue: true,
        explanation:
          'Đúng: IMF có chức năng giám sát và ổn định hệ thống tiền tệ quốc tế, hỗ trợ tài chính khi các nước thành viên gặp khó khăn cán cân thanh toán.'
      },
      {
        key: 'c',
        text: 'Tất cả các quốc gia khi gia nhập WTO đều phải tuân thủ các nguyên tắc tự do hóa thương mại và minh bạch hóa.',
        isTrue: true,
        explanation:
          'Đúng: Các nguyên tắc cốt lõi của WTO (như không phân biệt đối xử, mở cửa thị trường, minh bạch hóa) áp dụng đối với toàn bộ các nước thành viên.'
      },
      {
        key: 'd',
        text: 'Việc trở thành thành viên của WTO giúp các doanh nghiệp trong nước tránh được hoàn toàn rủi ro từ các vụ kiện thương mại.',
        isTrue: false,
        explanation:
          'Sai: Gia nhập WTO giúp doanh nghiệp có cơ chế giải quyết tranh chấp công bằng hơn, nhưng không thể "tránh được hoàn toàn" các vụ kiện phòng vệ thương mại (chống bán phá giá, trợ cấp...).'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 2 (WTO, IMF, WB & Toàn cầu hóa)'
  },
  {
    id: 'hk1-tf-3',
    order: 3,
    originalLabel: 'Câu 3 (Đúng/Sai)',
    topicId: 1,
    visualTag: 'world-security',
    passage:
      'Hiện nay, ở một số khu vực trên thế giới, hòa bình và an ninh quốc tế đang đối mặt với nhiều vấn đề như: đói nghèo, phân biệt chủng tộc, sắc tộc, tôn giáo, xung đột vũ trang, biến đổi khí hậu, tranh chấp biên giới, lãnh thổ,... diễn ra với nhiều mức độ khác nhau.',
    statements: [
      {
        key: 'a',
        text: 'Tổ chức Liên hợp quốc (UN) được coi là trung tâm điều hòa các vấn đề quốc tế vì mục tiêu chung.',
        isTrue: true,
        explanation:
          'Đúng: Liên hợp quốc giữ vai trò trung tâm điều hòa các nỗ lực quốc tế vì hòa bình, an ninh và phát triển chung.'
      },
      {
        key: 'b',
        text: 'Tổ chức có vai trò quan trọng nhất trong việc ổn định nền tài chính toàn cầu là WTO.',
        isTrue: false,
        explanation:
          'Sai: Tổ chức có vai trò trọng yếu trong ổn định hệ thống tiền tệ và tài chính toàn cầu là IMF (cùng WB), còn WTO phụ trách thương mại toàn cầu.'
      },
      {
        key: 'c',
        text: 'Tình trạng phân hóa giàu nghèo giữa các nước dẫn tới nguy cơ mất an ninh toàn cầu.',
        isTrue: true,
        explanation:
          'Đúng: Khoảng cách giàu nghèo và bất bình đẳng gia tăng là nguyên nhân làm phát sinh bất ổn xã hội, xung đột, di cư và mất an ninh toàn cầu.'
      },
      {
        key: 'd',
        text: 'Sự thiếu ổn định và mất an ninh toàn cầu chỉ gây thiệt hại cho các nước chậm phát triển.',
        isTrue: false,
        explanation:
          'Sai: Trong thế giới phụ thuộc lẫn nhau, xung đột, khủng bố, biến đổi khí hậu hay đứt gãy chuỗi cung ứng gây thiệt hại cho cả các nước phát triển và đang phát triển.'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 3 (Hòa bình và an ninh thế giới)'
  },
  {
    id: 'hk1-tf-4',
    order: 4,
    originalLabel: 'Câu 4 (Đúng/Sai)',
    topicId: 2,
    visualTag: 'latam-geo',
    passage:
      'Lãnh thổ Mỹ La-tinh rộng lớn và trải dài trên nhiều vĩ độ nên khu vực này có nhiều đới và kiểu khí hậu khác nhau. Đới khí hậu xích đạo và cận xích đạo nằm ở quần đảo Ăng-ti, đồng bằng La-nốt và đồng bằng A-ma-dôn với nhiệt độ nóng quanh năm và lượng mưa lớn, thuận lợi cho phát triển nông nghiệp và rừng.',
    statements: [
      {
        key: 'a',
        text: 'Đồng bằng A-ma-dôn chủ yếu thuộc đới khí hậu ôn đới gió mùa.',
        isTrue: false,
        explanation:
          'Sai: Theo ngay đoạn thông tin, đồng bằng A-ma-dôn nằm trong đới khí hậu xích đạo và cận xích đạo nóng ẩm quanh năm.'
      },
      {
        key: 'b',
        text: 'Hoang mạc A-ta-ca-ma là khu vực có khí hậu khô hạn nhất Mỹ La-tinh.',
        isTrue: true,
        explanation:
          'Đúng: Hoang mạc A-ta-ca-ma nằm dọc bờ tây Trung An-đét (ảnh hưởng dòng biển lạnh và địa hình chắn gió) là vùng khô hạn bậc nhất Mỹ La-tinh và thế giới.'
      },
      {
        key: 'c',
        text: 'Mỹ La-tinh phát triển nền nông nghiệp với cơ cấu đa dạng chủ yếu do có nhiều đới và kiểu khí hậu khác nhau.',
        isTrue: true,
        explanation:
          'Đúng: Sự phân hóa đa dạng các đới và kiểu khí hậu (xích đạo, cận xích đạo, nhiệt đới, cận nhiệt, ôn đới, núi cao) tạo điều kiện trồng nhiều loại cây, vật nuôi khác nhau.'
      },
      {
        key: 'd',
        text: 'Lãnh thổ Mỹ La-tinh rộng lớn và trải dài trên nhiều vĩ độ nên thiên nhiên có sự phân hóa Bắc - Nam.',
        isTrue: true,
        explanation:
          'Đúng: Trải dài từ khoảng 33°B xuống gần 54°N giúp thiên nhiên Mỹ La-tinh phân hóa rõ rệt theo chiều Bắc - Nam.'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 4 (Khí hậu & tự nhiên Mỹ La-tinh)'
  },
  {
    id: 'hk1-tf-5',
    order: 5,
    originalLabel: 'Câu 5 (Đúng/Sai)',
    topicId: 3,
    visualTag: 'eu-institutions',
    passage:
      'Liên minh châu Âu (EU) là một tổ chức kinh tế khu vực có vị trí quan trọng trên thế giới. Mục tiêu của EU là thúc đẩy tự do lưu thông, tăng cường liên kết giữa các quốc gia thành viên về mọi mặt. Việc thúc đẩy thị trường chung châu Âu không chỉ mang lại lợi ích cho các doanh nghiệp mà còn góp phần vào sự phát triển bền vững và cân bằng của khu vực, từ đó tạo ra cơ hội mới cho sự phát triển kinh tế và xã hội của toàn bộ EU.',
    statements: [
      {
        key: 'a',
        text: 'EU thiết lập thị trường chung nhằm tăng cường liên kết giữa các quốc gia thành viên.',
        isTrue: true,
        explanation:
          'Đúng: Đoạn thông tin khẳng định EU thúc đẩy tự do lưu thông và thị trường chung nhằm tăng cường liên kết giữa các nước thành viên.'
      },
      {
        key: 'b',
        text: 'Số lượng các quốc gia thành viên của Liên minh châu Âu (EU) luôn ổn định.',
        isTrue: false,
        explanation:
          'Sai: Số lượng thành viên EU thay đổi theo lịch sử: mở rộng từ 6 nước sáng lập (1957) lên 28 nước, rồi giảm còn 27 nước sau khi Vương quốc Anh rời EU năm 2020.'
      },
      {
        key: 'c',
        text: 'Liên minh châu Âu (EU) là trung tâm kinh tế phát triển hàng đầu trên thế giới.',
        isTrue: true,
        explanation:
          'Đúng: EU là một trong những trung tâm kinh tế, thương mại và tài chính hàng đầu thế giới.'
      },
      {
        key: 'd',
        text: 'Cộng hòa Liên bang Đức là một trong các quốc gia có nền kinh tế phát triển hàng đầu trong EU.',
        isTrue: true,
        explanation:
          'Đúng: Cộng hòa Liên bang Đức là nền kinh tế đầu tàu lớn nhất trong Liên minh châu Âu.'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 5 (Liên minh châu Âu EU)'
  },
  {
    id: 'hk1-tf-6',
    order: 6,
    originalLabel: 'Câu 6 (Đúng/Sai)',
    topicId: 4,
    visualTag: 'sea-social-econ',
    passage:
      'Thương mại có vai trò điều tiết, thúc đẩy các ngành sản xuất phát triển. Nội thương phát triển nhanh, thể hiện ở giá trị và khối lượng hàng hóa, dịch vụ trao đổi trên thị trường ngày càng lớn, hình thành các hình thức mới như siêu thị, trung tâm thương mại. Ngoại thương đóng vai trò then chốt đối với tất cả các quốc gia trong khu vực. Hầu hết các quốc gia đều có trị giá xuất khẩu lớn hơn trị giá nhập khẩu.',
    statements: [
      {
        key: 'a',
        text: 'Ngoại thương là ngành giữ vai trò then chốt trong hoạt động kinh tế đối ngoại của các quốc gia Đông Nam Á.',
        isTrue: true,
        explanation:
          'Đúng: Đoạn tư liệu nêu rõ ngoại thương đóng vai trò then chốt đối với tất cả các quốc gia trong khu vực.'
      },
      {
        key: 'b',
        text: 'Sự xuất hiện ngày càng nhiều các siêu thị và trung tâm thương mại hiện đại phản ánh sự phát triển mạnh mẽ của nội thương.',
        isTrue: true,
        explanation:
          'Đúng: Đoạn tư liệu nêu nội thương phát triển nhanh, hình thành các hình thức hiện đại như siêu thị, trung tâm thương mại.'
      },
      {
        key: 'c',
        text: 'Đặc điểm chung về cán cân thương mại của các quốc gia trong khu vực Đông Nam Á hiện nay là nhập siêu.',
        isTrue: false,
        explanation:
          'Sai: Đoạn tư liệu nêu "Hầu hết các quốc gia đều có trị giá xuất khẩu lớn hơn trị giá nhập khẩu", tức là xuất siêu chứ không phải nhập siêu.'
      },
      {
        key: 'd',
        text: 'Việc đa dạng hóa thị trường và mặt hàng xuất khẩu giúp các nước trong khu vực giảm bớt sự lệ thuộc vào một vài đối tác lớn.',
        isTrue: true,
        explanation:
          'Đúng: Đa dạng hóa thị trường và mặt hàng giúp phân tán rủi ro thương mại và tăng tính chủ động cho ngoại thương khu vực.'
      }
    ],
    sourceSection: 'Phần TN Đúng/Sai · Câu 6 (Thương mại Đông Nam Á)'
  }
];
