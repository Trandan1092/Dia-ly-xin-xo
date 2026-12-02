import React, { useEffect, useState } from 'react';
import { VisualTag } from '../types/geo';

interface VisualStageSVGProps {
  visualTag: VisualTag;
}

interface InteractiveNode {
  id: string;
  label: string;
  detail: string;
}

const TAG_NODES: Record<
  VisualTag,
  { title: string; coord: string; caption: string; nodes: InteractiveNode[] }
> = {
  'world-groups': {
    title: 'Phân hóa Nhóm nước Phát triển & Đang phát triển',
    coord: 'HDI · GNI · GDP',
    caption: 'Chọn từng chỉ tiêu để đối chiếu ranh giới phân loại trong đề cương HKI.',
    nodes: [
      {
        id: 'wg-gni',
        label: 'GNI/người & GDP',
        detail:
          'Nước phát triển có GNI/người cao; hầu hết nước đang phát triển có quy mô GDP trung bình và thấp (GNI cao đơn lẻ chưa chắc là phát triển).'
      },
      {
        id: 'wg-hdi',
        label: 'Chỉ số HDI (3 mặt)',
        detail:
          'HDI đánh giá theo 3 phương diện: Sức khỏe (tuổi thọ), Học vấn và Thu nhập — KHÔNG tính diện tích lãnh thổ.'
      },
      {
        id: 'wg-sector',
        label: 'Cơ cấu ngành & Tri thức',
        detail:
          'Phát triển: KV I rất thấp, KV III rất cao, tập trung kinh tế tri thức. Đang phát triển: chuyển dịch tăng công nghiệp - xây dựng và dịch vụ.'
      },
      {
        id: 'wg-pop',
        label: 'Dân số & Xã hội',
        detail:
          'Phát triển: tăng tự nhiên thấp, tuổi thọ cao. Đang phát triển: chất lượng sống, tuổi thọ và số năm đi học đang tăng.'
      }
    ]
  },
  'world-globalization': {
    title: 'Toàn cầu hóa & Khu vực hóa kinh tế',
    coord: 'WTO · IMF · WB',
    caption: 'Nhấn vào từng trụ cột để phân biệt nhanh các biểu hiện và hệ quả.',
    nodes: [
      {
        id: 'gl-def',
        label: 'Bản chất & Hệ quả',
        detail:
          'Liên kết trên nhiều mặt (kinh tế, văn hóa, khoa học — KHÔNG phải chính trị). Hệ quả quan trọng nhất: thúc đẩy sản xuất phát triển.'
      },
      {
        id: 'gl-wto',
        label: 'WTO · IMF · WB',
        detail:
          'WTO (166 thành viên năm 2024, VN thứ 150 từ 2007) giải quyết tranh chấp TM; IMF & WB ổn định tiền tệ và tài chính toàn cầu.'
      },
      {
        id: 'gl-tnc',
        label: 'Công ty đa quốc gia & TMĐT',
        detail:
          'Công ty đa quốc gia chi phối chuỗi giá trị; thương mại điện tử phát triển mạnh; áp dụng tiêu chuẩn toàn cầu thống nhất.'
      },
      {
        id: 'gl-reg',
        label: 'Khu vực hóa kinh tế',
        detail:
          'Liên kết giữa các nước có tương đồng với nhau (EU, ASEAN...). Thách thức chủ yếu: tự chủ kinh tế và quyền lực quốc gia.'
      }
    ]
  },
  'world-security': {
    title: 'Hòa bình & An ninh toàn cầu (UN)',
    coord: '40°N · 74°W (NYC)',
    caption: 'Chọn từng nhóm vấn đề an ninh để ôn tập nhanh.',
    nodes: [
      {
        id: 'sec-un',
        label: 'Liên hợp quốc (UN)',
        detail:
          'Trụ sở tại Niu Oóc (Hoa Kỳ). Nhiệm vụ trung tâm: duy trì hòa bình, trật tự thế giới và điều hòa nỗ lực quốc tế (không ổn định tiền tệ như IMF).'
      },
      {
        id: 'sec-trad',
        label: 'An ninh truyền thống',
        detail:
          'Chiến tranh và xung đột quân sự truyền thống; mất an ninh toàn cầu gây thiệt hại cho cả nước phát triển lẫn đang phát triển.'
      },
      {
        id: 'sec-food',
        label: 'Lương thực & Năng lượng',
        detail:
          'Đông Phi chịu nạn đói nặng nhất. Năng lượng hóa thạch vẫn chiếm tỉ trọng lớn nhất trong cơ cấu sử dụng năng lượng thế giới.'
      },
      {
        id: 'sec-cyber',
        label: 'An ninh mạng (CNTT)',
        detail:
          'An ninh mạng gắn liền với sự phát triển của ngành Công nghệ thông tin và truyền thông số.'
      }
    ]
  },
  'latam-geo': {
    title: 'Tự nhiên & Vị trí địa lí Mỹ La-tinh',
    coord: '15°S · 60°W',
    caption: 'Chọn từng yếu tố tự nhiên để đối chiếu đáp án chính xác.',
    nodes: [
      {
        id: 'la-pos',
        label: 'Bán cầu Tây & 2 Đại dương',
        detail:
          'Đất liền nằm hoàn toàn ở bán cầu Tây; giáp Thái Bình Dương (tây) và Đại Tây Dương (đông); tiếp giáp Hoa Kỳ rất thuận lợi giao lưu.'
      },
      {
        id: 'la-ter',
        label: 'Địa hình & Sông A-ma-dôn',
        detail:
          'Phía đông Nam Mỹ là Sơn nguyên Bra-xin; Trung Mỹ núi cao phía Tây, đồng bằng hẹp phía Đông; ĐB A-ma-dôn đa dạng sinh học cao nhất.'
      },
      {
        id: 'la-clim',
        label: 'Nhiệt đới, Cận xích đạo & A-ta-ca-ma',
        detail:
          'Phần lớn nhiệt đới & cận xích đạo; phân hóa Bắc - Nam rõ rệt; hoang mạc A-ta-ca-ma khô hạn nhất.'
      },
      {
        id: 'la-eco',
        label: 'Rừng & Biển Mỹ La-tinh',
        detail:
          'Rừng nhiệt đới là thảm tiêu biểu; rừng tự nhiên > rừng trồng; suy giảm do khai thác quá mức. Vùng biển lo ngại cạn kiệt tài nguyên & ô nhiễm.'
      }
    ]
  },
  'latam-social-econ': {
    title: 'Dân cư, Xã hội & Kinh tế Mỹ La-tinh',
    coord: '14°S · 51°W',
    caption: 'Nhấn vào từng thẻ để ôn đặc trưng dân cư và kinh tế khu vực.',
    nodes: [
      {
        id: 'la-urb',
        label: 'Đô thị hóa & Cơ cấu vàng',
        detail:
          'Tỉ lệ dân thành thị cao và tăng nhanh; cơ cấu dân số vàng -> nguồn lao động dồi dào và thị trường tiêu thụ rộng.'
      },
      {
        id: 'la-gap',
        label: 'Chênh lệch giàu nghèo',
        detail:
          'Vấn đề dân cư - xã hội đáng quan tâm nhất ở Mỹ La-tinh (và cả Bra-xin) là chênh lệch giàu nghèo / mức sống rất lớn.'
      },
      {
        id: 'la-bra',
        label: 'Bra-xin GDP hàng đầu',
        detail:
          'Bra-xin là quốc gia có quy mô GDP đứng hàng đầu trong khu vực Mỹ La-tinh.'
      },
      {
        id: 'la-sol',
        label: 'Biện pháp phát triển',
        detail:
          'Tích cực hội nhập, thay đổi cơ cấu kinh tế và thực hiện chính sách hướng đến người dân.'
      }
    ]
  },
  'eu-history': {
    title: 'Lịch sử hình thành & Đồng tiền chung Ơ-rô (EU)',
    coord: '1967 · 1993 · EUR',
    caption: 'Chọn từng cột mốc hoặc đặc trưng tiền tệ của EU.',
    nodes: [
      {
        id: 'euh-1967',
        label: '1967 · Cộng đồng châu Âu',
        detail:
          'Cộng đồng châu Âu (EC) được thành lập năm 1967 (1957 lập EEC; 1993 đổi tên thành Liên minh châu Âu EU).'
      },
      {
        id: 'euh-euro',
        label: 'Đồng tiền chung ơ-rô',
        detail:
          'EU là tổ chức khu vực kinh tế dùng đồng tiền chung; giúp giảm rủi ro và chi phí chuyển đổi tiền tệ trong giao dịch nội bộ.'
      },
      {
        id: 'euh-members',
        label: 'Biến động thành viên',
        detail:
          'Số lượng thành viên EU không luôn ổn định (tăng dần qua các đợt mở rộng và Vương quốc Anh rời EU năm 2020); không phải mọi nước châu Âu đều tham gia.'
      }
    ]
  },
  'eu-freedoms': {
    title: 'Thị trường chung & Hạ tầng kết nối EU',
    coord: '4 TỰ DO · MĂNG-SƠ',
    caption: 'Nhấn vào từng thành phần của Thị trường chung châu Âu.',
    nodes: [
      {
        id: 'euf-4',
        label: '4 quyền tự do lưu thông',
        detail:
          'Bao gồm tự do lưu thông: Dịch vụ, Hàng hóa, Tiền vốn và Con người (tự do di chuyển).'
      },
      {
        id: 'euf-move',
        label: 'Tự do di chuyển',
        detail:
          'Bao gồm đi lại, cư trú và lựa chọn nơi làm việc (không gồm dịch vụ vận tải, kiểm toán hay thông tin liên lạc).'
      },
      {
        id: 'euf-mkt',
        label: 'Dỡ bỏ rào cản TM',
        detail:
          'Đối với thị trường nội địa, các nước thành viên EU đã dỡ bỏ các rào cản đối với thương mại.'
      },
      {
        id: 'euf-tunnel',
        label: 'Hầm biển Măng-sơ',
        detail:
          'Đường hầm giao thông dưới biển Măng-sơ kết nối trực tiếp Vương quốc Anh với lục địa châu Âu.'
      }
    ]
  },
  'eu-institutions': {
    title: 'Trụ sở, Cơ quan & Mục tiêu Liên minh châu Âu',
    coord: '50°N · 04°E (BRUSSELS)',
    caption: 'Chọn từng khối để đối chiếu vai trò thể chế và mục tiêu EU.',
    nodes: [
      {
        id: 'eui-hq',
        label: 'Trụ sở Brúc-xen (Bỉ)',
        detail: 'Trụ sở chính hiện nay của Liên minh châu Âu đặt tại Brúc-xen (Bỉ).'
      },
      {
        id: 'eui-council',
        label: 'Hội đồng châu Âu',
        detail:
          'Cơ quan đặt ra các định hướng chung (chính trị tối cao) ở Liên minh châu Âu.'
      },
      {
        id: 'eui-goal',
        label: 'Mục tiêu khái quát',
        detail:
          'Xây dựng, phát triển một khu vực có sự hòa hợp về kinh tế, chính trị và xã hội.'
      },
      {
        id: 'eui-econ',
        label: 'Vị thế & CHLB Đức',
        detail:
          'EU là trung tâm kinh tế hàng đầu thế giới (vẫn còn chênh lệch nội khối); CHLB Đức là nền kinh tế hàng đầu trong EU.'
      }
    ]
  },
  'sea-natural': {
    title: 'Vị trí kiến tạo, Thiên tai & Khoáng sản Đông Nam Á',
    coord: '08°N · 108°E',
    caption: 'Nhấn vào từng nhân tố tự nhiên để phân biệt chính xác.',
    nodes: [
      {
        id: 'sean-quake',
        label: 'Vành đai lửa TBD -> Động đất',
        detail:
          'Do vị trí kề sát vành đai lửa Thái Bình Dương nên Đông Nam Á thường xuyên xảy ra động đất (và núi lửa).'
      },
      {
        id: 'sean-storm',
        label: 'Áp thấp nhiệt đới -> Bão',
        detail:
          'Do nằm trong khu vực hoạt động nhiều của áp thấp nhiệt đới nên Đông Nam Á thường xuyên xảy ra bão.'
      },
      {
        id: 'sean-oil',
        label: 'Dầu khí thềm lục địa',
        detail:
          'Nguồn tài nguyên khoáng sản quan trọng ở vùng thềm lục địa nhiều nước Đông Nam Á là dầu khí.'
      }
    ]
  },
  'sea-social-econ': {
    title: 'Dân cư, Tôn giáo & Chuyển dịch kinh tế ĐNA',
    coord: '12°N · 105°E',
    caption: 'Chọn từng khía cạnh xã hội – kinh tế khu vực Đông Nam Á.',
    nodes: [
      {
        id: 'seas-pop',
        label: 'Dân đông, mật độ cao',
        detail:
          'Dân số đông, mật độ dân số cao, nguồn lao động dồi dào, phân bố không đều, tỉ lệ nam - nữ cân bằng (không phải nước nào cũng dân số già).'
      },
      {
        id: 'seas-rel',
        label: 'Đa dạng tôn giáo',
        detail:
          'Đông Nam Á có sự xuất hiện của hầu hết các tôn giáo lớn trên thế giới (Phật giáo, Hồi giáo, Thiên Chúa giáo...).'
      },
      {
        id: 'seas-econ',
        label: 'CNH – HĐH & Lúa gạo',
        detail:
          'Kinh tế chuyển dịch theo hướng công nghiệp hóa, hiện đại hóa; cây lương thực truyền thống quan trọng nhất là lúa gạo.'
      },
      {
        id: 'seas-trade',
        label: 'Nội thương & Xuất siêu',
        detail:
          'Siêu thị/TTTM phát triển mạnh; ngoại thương then chốt, hầu hết các nước có trị giá xuất khẩu > nhập khẩu (xuất siêu).'
      }
    ]
  },
  'sea-asean': {
    title: 'Hiệp hội các quốc gia Đông Nam Á (ASEAN)',
    coord: '1967 · VN 1995',
    caption: 'Chọn từng thẻ để ôn tập các mốc gia nhập và mục tiêu ASEAN.',
    nodes: [
      {
        id: 'as-vn',
        label: 'Việt Nam gia nhập 1995',
        detail:
          'Việt Nam chính thức gia nhập ASEAN năm 1995 (Bru-nây 1984; Lào và Mi-an-ma gia nhập năm 1997).'
      },
      {
        id: 'as-goal',
        label: 'Mục tiêu tổng quát ASEAN',
        detail:
          'Đoàn kết và hợp tác vì một ASEAN hòa bình, an ninh, ổn định và cùng phát triển.'
      }
    ]
  },
  'skill-coming-soon': {
    title: 'Kỹ năng xử lý số liệu Địa Lý 11 (HKI)',
    coord: 'COMING SOON',
    caption: 'Coming soon, câu chưa được soạn xong — xem trước 6 dạng công thức trong đề cương.',
    nodes: [
      {
        id: 'sk-1',
        label: 'Mật độ · Biên độ nhiệt · Đai cao',
        detail:
          'Mật độ dân số = Dân số / Diện tích; Biên độ nhiệt = Tmax - Tmin; Đai cao = chênh lệch độ cao × (0,6°C hoặc 1°C / 100m).'
      },
      {
        id: 'sk-2',
        label: 'Quy mô · Tỉ trọng · Tăng trưởng',
        detail:
          'Tỉ trọng (%) = (Thành phần / Tổng) × 100; Tốc độ tăng trưởng (%) = (Năm sau / Năm gốc) × 100.'
      }
    ]
  }
};

export const VisualStageSVG: React.FC<VisualStageSVGProps> = ({ visualTag }) => {
  const config = TAG_NODES[visualTag] || TAG_NODES['world-groups'];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(config.nodes[0].id);

  useEffect(() => {
    setSelectedNodeId(config.nodes[0].id);
  }, [visualTag, config.nodes]);

  const activeNode = config.nodes.find((n) => n.id === selectedNodeId) || config.nodes[0];

  const renderDiagram = () => {
    switch (visualTag) {
      case 'world-groups':
        return (
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <rect width="360" height="175" rx="8" fill="#E6ECEE" className="dark:fill-[#0B1B20]" />
            <rect
              x="18"
              y="22"
              width="154"
              height="130"
              rx="8"
              fill="#D7ECE5"
              stroke="#11694E"
              strokeWidth="1.5"
              className="cursor-pointer"
              onClick={() => setSelectedNodeId('wg-gni')}
            />
            <text x="95" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#11694E">
              NƯỚC PHÁT TRIỂN
            </text>
            <text x="95" y="66" textAnchor="middle" fontSize="9" fill="#142328">
              • GNI/người cao · HDI rất cao
            </text>
            <text x="95" y="84" textAnchor="middle" fontSize="9" fill="#142328">
              • KV III rất cao · Kinh tế tri thức
            </text>
            <text x="95" y="102" textAnchor="middle" fontSize="9" fill="#142328">
              • Tăng tự nhiên thấp · Tuổi thọ cao
            </text>

            <rect
              x="188"
              y="22"
              width="154"
              height="130"
              rx="8"
              fill="#F2E5D2"
              stroke="#C85A32"
              strokeWidth="1.5"
              className="cursor-pointer"
              onClick={() => setSelectedNodeId('wg-sector')}
            />
            <text x="265" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#C85A32">
              ĐANG PHÁT TRIỂN
            </text>
            <text x="265" y="66" textAnchor="middle" fontSize="9" fill="#142328">
              • Quy mô GDP trung bình &amp; thấp
            </text>
            <text x="265" y="84" textAnchor="middle" fontSize="9" fill="#142328">
              • Cơ cấu hướng công nghiệp hóa
            </text>
            <text x="265" y="102" textAnchor="middle" fontSize="9" fill="#142328">
              • Tuổi thọ &amp; đi học đang tăng
            </text>
          </svg>
        );

      case 'world-globalization':
      case 'world-security':
        return (
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <rect width="360" height="175" rx="8" fill="#E6ECEE" className="dark:fill-[#0B1B20]" />
            <circle cx="180" cy="88" r="38" fill="#0F4C5C" />
            <text x="180" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#EFF3F4">
              {visualTag === 'world-security' ? 'AN NINH' : 'TOÀN CẦU'}
            </text>
            <text x="180" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#F3D5B5">
              {visualTag === 'world-security' ? 'TOÀN CẦU (UN)' : 'HÓA & KHU VỰC'}
            </text>
            {config.nodes.slice(0, 4).map((nd, idx) => {
              const positions = [
                { x: 16, y: 18 },
                { x: 224, y: 18 },
                { x: 16, y: 120 },
                { x: 224, y: 120 }
              ];
              const p = positions[idx];
              const act = activeNode.id === nd.id;
              return (
                <g key={nd.id} className="cursor-pointer" onClick={() => setSelectedNodeId(nd.id)}>
                  <rect
                    x={p.x}
                    y={p.y}
                    width="120"
                    height="36"
                    rx="6"
                    fill={act ? '#C85A32' : '#EFF3F4'}
                    stroke={act ? '#C85A32' : '#BFCBCE'}
                  />
                  <text
                    x={p.x + 60}
                    y={p.y + 22}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill={act ? '#EFF3F4' : '#142328'}
                  >
                    {nd.label}
                  </text>
                </g>
              );
            })}
          </svg>
        );

      case 'latam-geo':
      case 'latam-social-econ':
        return (
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <rect width="360" height="175" rx="8" fill="#DAE2E5" className="dark:fill-[#0B1B20]" />
            <text x="52" y="95" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0F4C5C">
              THÁI BÌNH DƯƠNG
            </text>
            <text x="308" y="95" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0F4C5C">
              ĐẠI TÂY DƯƠNG
            </text>
            <path
              d="M145 20 L215 24 L245 78 L205 154 L166 154 L148 92 L124 44 Z"
              fill="#C7D4CE"
              stroke="#0F4C5C"
              strokeWidth="1.5"
            />
            <text x="184" y="66" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#142328">
              ĐB A-ma-dôn
            </text>
            <text x="210" y="94" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#C85A32">
              SN Bra-xin
            </text>
            <text x="182" y="166" textAnchor="middle" fontSize="8.5" fill="#3E5259">
              Bán cầu Tây · Giáp Hoa Kỳ · Nhiệt đới &amp; Cận xích đạo
            </text>
          </svg>
        );

      case 'eu-history':
      case 'eu-freedoms':
      case 'eu-institutions':
        return (
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <rect width="360" height="175" rx="8" fill="#E6ECEE" className="dark:fill-[#0B1B20]" />
            {config.nodes.map((node, idx) => {
              const y = 14 + idx * 38;
              const act = activeNode.id === node.id;
              return (
                <g key={node.id} className="cursor-pointer" onClick={() => setSelectedNodeId(node.id)}>
                  <rect
                    x="22"
                    y={y}
                    width="316"
                    height="32"
                    rx="6"
                    fill={act ? '#0F4C5C' : '#EFF3F4'}
                    stroke={act ? '#0F4C5C' : '#BFCBCE'}
                  />
                  <circle cx="40" cy={y + 16} r="5" fill={act ? '#C85A32' : '#0F4C5C'} />
                  <text
                    x="54"
                    y={y + 20}
                    fontSize="10"
                    fontWeight="600"
                    fill={act ? '#EFF3F4' : '#142328'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        );

      case 'sea-natural':
      case 'sea-social-econ':
      case 'sea-asean':
      default:
        return (
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <rect width="360" height="175" rx="8" fill="#DAE2E5" className="dark:fill-[#0B1B20]" />
            <rect x="24" y="20" width="312" height="32" rx="6" fill="#0F4C5C" />
            <text x="180" y="40" textAnchor="middle" fontSize="10" fontWeight="700" fill="#EFF3F4">
              {visualTag === 'skill-coming-soon'
                ? 'KỸ NĂNG XỬ LÝ SỐ LIỆU (COMING SOON)'
                : 'KHU VỰC ĐÔNG NAM Á & ASEAN (VN 1995)'}
            </text>
            {config.nodes.slice(0, 3).map((node, idx) => {
              const y = 64 + idx * 34;
              const act = activeNode.id === node.id;
              return (
                <g key={node.id} className="cursor-pointer" onClick={() => setSelectedNodeId(node.id)}>
                  <rect
                    x="24"
                    y={y}
                    width="312"
                    height="28"
                    rx="5"
                    fill={act ? '#C85A32' : '#EFF3F4'}
                    stroke={act ? '#C85A32' : '#BFCBCE'}
                  />
                  <text
                    x="180"
                    y={y + 18}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill={act ? '#EFF3F4' : '#142328'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        );
    }
  };

  return (
    <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#C85A32] dark:text-[#F59E0B] font-semibold">
            Atlas Trọng Tâm · {config.coord}
          </p>
          <h3 className="text-base font-semibold text-[#142328] dark:text-[#E7F2F4] mt-0.5">
            {config.title}
          </h3>
        </div>
      </div>

      <div className="rounded-lg border border-[#BFCBCE] dark:border-[#1E414B] overflow-hidden bg-[#E6ECEE] dark:bg-[#0B1B20]">
        {renderDiagram()}
      </div>

      <p className="text-xs text-[#5C7077] dark:text-[#7898A1] mt-3 mb-2.5">{config.caption}</p>

      <div className="flex flex-wrap gap-1.5">
        {config.nodes.map((node) => {
          const isSelected = activeNode.id === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNodeId(node.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                  : 'bg-[#E2E8EA] dark:bg-[#0B1B20] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B]'
              }`}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs leading-relaxed text-[#142328] dark:text-[#E7F2F4]">
        <span className="font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">{activeNode.label}: </span>
        {activeNode.detail}
      </div>
    </div>
  );
};
