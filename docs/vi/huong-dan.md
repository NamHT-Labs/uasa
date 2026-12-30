# Hướng dẫn sử dụng UASA

Bản tiếng Việt cho người dùng. Chi tiết kỹ thuật sâu hơn nằm ở tài liệu tiếng Anh, có link ở từng mục.

- [1. UASA làm gì](#1-uasa-làm-gì)
- [2. Lần đầu: từ bản yêu cầu đến thiết kế](#2-lần-đầu-từ-bản-yêu-cầu-đến-thiết-kế)
- [3. Từ thiết kế đến code](#3-từ-thiết-kế-đến-code)
- [4. Chỉ cần một project mới](#4-chỉ-cần-một-project-mới)
- [5. Đã có sẵn code](#5-đã-có-sẵn-code)
- [6. Chọn skill nào](#6-chọn-skill-nào)
- [7. Cách UASA suy nghĩ](#7-cách-uasa-suy-nghĩ)
- [8. Cấu hình](#8-cấu-hình)
- [9. Công cụ dòng lệnh](#9-công-cụ-dòng-lệnh)
- [10. Khi có trục trặc](#10-khi-có-trục-trặc)

## 1. UASA làm gì

Hình dung bạn thuê người xây nhà. Thợ giỏi mà không có bản vẽ thì vẫn xây ra căn nhà lệch ý. UASA thêm phần kiến trúc sư: hỏi cho rõ, vẽ, thử xem bản vẽ có đứng vững không, đưa bạn ký, rồi mới cho xây, và quay lại kiểm tra công trình.

| Bạn đang có | UASA giúp |
|---|---|
| ý tưởng, biên bản họp, PDF yêu cầu | thành bộ thiết kế có thể giao cho đội làm |
| tên công nghệ đã chọn | thành project chạy được, đúng cấu trúc |
| thiết kế đã duyệt | thành database, API, rồi code |
| code đã viết | tìm lỗi, xem còn đúng thiết kế không, đánh giá thay đổi |

## 2. Lần đầu: từ bản yêu cầu đến thiết kế

**Bước 1.** Bỏ những gì bạn có vào một thư mục: brief, ghi chú, PDF, email. Thiếu hay mâu thuẫn cũng không sao, tìm ra chúng là việc của UASA. Muốn thử ngay thì chép [brief mẫu](../../examples/clinic-booking/brief.md) vào một thư mục trống.

**Bước 2.** Mở AI ở thư mục đó và nói:

> Đọc brief.md rồi viết blueprint để team mình làm theo. Viết tài liệu bằng tiếng Việt.

AI báo sẽ làm cỡ nào (nhỏ, chuẩn, đầy đủ) và sẽ dừng ở đâu.

**Bước 3.** Đọc `project-blueprint/README.md`. Chỉ một trang. Bảng đầu tiên là những câu cần bạn quyết, kèm đề xuất và điều sẽ xảy ra nếu không ai trả lời.

**Bước 4.** Dù ít thời gian, hãy xem thêm hai chỗ:

- Mục **"What we added"**: những thứ khách hàng không yêu cầu mà AI thêm vào. Không cần thì gạch đi.
- Bảng **case walk** trong `data.md`: các luật quan trọng nhất được thử trong mọi tình huống oái oăm.

**Bước 5.** Quyết định, ví dụ:

> Câu 1 và 4: theo đề xuất. Câu 2: hai tiếng. Duyệt, người duyệt là Hanna.

AI ghi lại ai duyệt gì, ngày nào. Từ đây nó mới được viết code.

## 3. Từ thiết kế đến code

| Nói | Kết quả |
|---|---|
| "Dựng project cho blueprint này" | bộ khung khớp với các quyết định, hoặc nói rõ là chưa có khung phù hợp |
| "Chuyển phần dữ liệu và API thành migration và OpenAPI" | file thật, từng luật được chạy thử trên database trống |
| "Làm mốc 1" | từng việc: viết test, viết code, chạy kiểm tra, đánh dấu xong |

Bước chuyển thành migration thường lộ ra một hai lỗ hổng của thiết kế. Trong ví dụ mẫu, nó tìm được ba lỗ hổng mà hai lần đọc soát đều bỏ sót. Chuyện đó bình thường và là lý do nên làm bước này sớm.

## 4. Chỉ cần một project mới

> Dựng API Python quản lý kho trong thư mục này. Team mình quen Python.

UASA chọn starter, sinh project, cài thư viện, chạy kiểm tra và báo kết quả.

| Starter | Dùng cho |
|---|---|
| `ts-api` | API bằng TypeScript (Fastify) |
| `ts-web` | web bằng Next.js |
| `ts-fullstack` | web và API chung một repo |
| `ts-cli` | công cụ dòng lệnh |
| `py-api` | API bằng Python (FastAPI) |
| `java-api` | API bằng Java (Spring Boot) |
| `rails-api` | API bằng Ruby on Rails |
| `go-api` | API bằng Go |
| `java-api-enterprise`, `ts-api-enterprise`, `py-api-enterprise` | API có folder kiểu enterprise: controller, service, repository, entity, dto, mapper, validator, constant |
| `ts-web-enterprise` | web Next.js có components, hooks, services, dto, mappers, validators, types |
| `ts-mcp` | máy chủ MCP: cho Claude, ChatGPT... dùng dữ liệu của ứng dụng, đúng quyền của từng người |
| `ts-assistant` | trợ lý trả lời từ tài liệu của bạn, có trích dẫn, giới hạn chi phí và bộ câu hỏi đo chất lượng |

**Sau đó hãy mở phiên mới ngay trong thư mục project.** Skill, vai trò và hook riêng của project chỉ được nạp lúc đó. Lệnh dùng đầu tiên thường là `/add-module`.

Stack khác (.NET, Laravel, Flutter...): UASA chỉ tới công cụ chính thức, gợi ý cấu trúc và cách kiểm tra, đồng thời nói rõ đó không phải khung đã kiểm thử.

## 5. Đã có sẵn code

| Nói | Skill | Kết quả |
|---|---|---|
| "Repo này thật ra chạy thế nào?" | `uasa-map` | `docs/system-map.md`, có bảng README nói gì và đúng hay sai |
| "Dựng CI/CD và Dockerfile cho project này" | `uasa-devops` | kiểm tra bằng công cụ, viết file, việc chạy thật thì hỏi bạn trước |
| "Đặt SLO và cảnh báo cho hệ thống" | `uasa-sre` | cách đo, mục tiêu đề xuất, ngân sách lỗi, ngưỡng cảnh báo |
| "Báo cáo ngày bị thiếu một lịch hẹn, sửa giúp" | `uasa-fix` | nguyên nhân gốc, test đỏ trước khi sửa, chỗ khác cùng lỗi, dữ liệu nào có thể đã sai |
| "Thêm chức năng xuất CSV" | `uasa-feature` | tính năng mới, theo đúng kiểu của tính năng giống nó nhất trong repo |
| "Thay SQLite bằng Postgres" | `uasa-stack` | chạy thật, đã thử tắt đi xem hỏng gì, có đường lùi |
| "Chỗ nào nên refactor trước?" | `uasa-refactor` | điểm nóng theo lịch sử Git, rồi từng bước nhỏ, hành vi giữ nguyên |
| "Viết test cho module này" | `uasa-test` | bảng: lời hứa nào, test nào, đã thấy đỏ ra sao |
| "Test luồng đặt hàng trên trình duyệt" | `uasa-e2e` | vài luồng quan trọng nhất, chạy ổn định |
| "Vẽ kiến trúc cho README" | `uasa-diagram` | hình SVG và trang HTML tương tác |
| "Nên làm gì tiếp?" | `uasa-radar` | `docs/radar.md`: tối đa bảy đề xuất, có bằng chứng |
| "Viết mô tả pull request cho Marta, bạn ấy ít thời gian" | `uasa-handover` | một trang: xem chỗ nào trước, đã chứng minh gì, chưa chạy gì |
| "Từ sáng nay khách đặt lịch bị lỗi!" | `uasa-ops` | tìm nguyên nhân có bằng chứng, từng bước một, xong có báo cáo sự cố |
| "Review giúp mình trước khi phát hành" | `uasa-review` | lỗi xếp theo mức nặng, mỗi lỗi có tình huống cụ thể |
| "Giờ khách muốn huỷ qua SMS thì đụng tới đâu?" | `uasa-change` | phần bị ảnh hưởng, các bước nhỏ |
| "Có nên đổi sang Postgres không?" | `uasa-decide` | so sánh, đề xuất, bản ghi quyết định |

## 6. Chọn skill nào

Bình thường không cần chọn, AI tự chọn. Muốn gọi đích danh: `/uasa-review` ở đa số công cụ, `/uasa:uasa-review` với plugin Claude Code, còn Codex thì gõ `$uasa` rồi chọn trong danh sách.

| Skill | Một câu |
|---|---|
| `uasa` | thiết kế trọn bộ từ bản yêu cầu |
| `uasa-new-project` | bắt đầu project từ bộ khung đã kiểm thử |
| `uasa-structure` | chọn cấu trúc folder, mỗi thứ để đâu |
| `uasa-decide` | trả lời một câu hỏi kỹ thuật và ghi lại quyết định |
| `uasa-contracts` | biến thiết kế thành migration, OpenAPI, và chứng minh |
| `uasa-build` | viết code theo blueprint đã duyệt |
| `uasa-review` | tìm lỗi trong thiết kế hoặc code |
| `uasa-handover` | chuẩn bị thay đổi đã xong cho người review |
| `uasa-ops` | phát hành, xử lý sự cố |
| `uasa-devops` | pipeline, Docker, Kubernetes, Terraform |
| `uasa-sre` | SLO, ngân sách lỗi, cảnh báo, giảm việc tay chân |
| `uasa-drift` | so code với blueprint |
| `uasa-change` | xem một thay đổi đụng tới đâu |
| `uasa-map` | hiểu một hệ thống có sẵn |
| `uasa-feature` | thêm tính năng vào code có sẵn, không cần blueprint |
| `uasa-fix` | sửa lỗi từ nguyên nhân gốc, có test chứng minh |
| `uasa-stack` | thêm, thay hoặc nâng cấp công nghệ |
| `uasa-refactor` | làm code dễ sửa hơn mà không đổi hành vi |
| `uasa-test` | viết test phát hiện được lỗi thật |
| `uasa-e2e` | test như người dùng, trên ứng dụng đang chạy |
| `uasa-diagram` | vẽ sơ đồ |
| `uasa-ai` | làm tính năng AI có đo lường và giới hạn |
| `uasa-radar` | xem project và bên ngoài, đề xuất việc đáng làm |

**Phân biệt các skill gần nhau**

| Phân vân giữa | Khác ở chỗ |
|---|---|
| `uasa-build` và `uasa-feature` | build đi theo blueprint đã duyệt, feature thì không cần |
| `uasa-decide` và `uasa-stack` | decide trả lời "có nên không", stack thì làm |
| `uasa-refactor` và `uasa-change` | refactor giữ nguyên hành vi, change là khi hành vi phải đổi |
| `uasa-review` và `uasa-handover` | review đi tìm lỗi, handover chỉ cho người review biết nên nhìn vào đâu |
| `uasa-review`, `uasa-drift`, `uasa-map` | "có gì sai không", "có đúng như đã hứa không", "nó là cái gì" |

**Về phần tự động đề xuất.** `uasa-radar` quét project (có test chưa, có gọi model AI không, file nào hay sửa nhất...), tra tin mới từ nguồn gốc, rồi đề xuất tối đa bảy việc. Nếu project có file `docs/radar.md`, plugin Claude Code sẽ nhắc một dòng khi file cũ hơn 30 ngày. Nó chỉ nhắc: không tự chạy, không tự cài gì.

Mô tả đầy đủ: [docs/skills.md](../skills.md).

## 7. Cách UASA suy nghĩ

**Bốn nhãn.** Mỗi ý trong thiết kế mang một nhãn:

| Nhãn | Nghĩa | Bạn nên |
|---|---|---|
| Confirmed | có nguyên văn trong tài liệu của bạn | yên tâm, máy đã đối chiếu |
| Inferred | suy ra từ tài liệu | xem suy luận có hợp lý không |
| Assumption | AI tự thêm | gạch đi hoặc xác nhận |
| Open | chỉ con người trả lời được | trả lời, hoặc chỉ ra ai trả lời được |

**Các cổng dừng:**

| Cổng | Trước khi | strict | balanced | autonomous |
|---|---|---|---|---|
| G1 | chọn kiến trúc | dừng | đi tiếp | đi tiếp |
| G2 | thiết kế chi tiết | dừng | đi tiếp | đi tiếp |
| G3 | viết dòng code đầu tiên | dừng | **dừng** | đi tiếp |
| G4 | sang mốc tiếp theo | dừng | **dừng** | đi tiếp |
| G5 | làm việc khó đảo ngược | **dừng** | **dừng** | **dừng** |

Việc khó đảo ngược gồm: xoá hoặc chuyển đổi dữ liệu, triển khai, đổi quyền, chi tiền, công bố.

**Đang vội?** Cứ nói "code luôn đi". UASA rút tài liệu xuống một trang, vẫn nghĩ kỹ các luật không được phép hỏng, ghi lại rằng bạn đã bỏ qua bước duyệt, rồi bắt đầu.

Chi tiết: [docs/workflow.md](../workflow.md).

## 8. Cấu hình

Không bắt buộc. Muốn đổi thì tạo `uasa.yaml` ở gốc project:

```yaml
version: 1
profile: enterprise       # universal | enterprise
overlays: [web, backend]  # web, mobile, backend, ai
policy: strict            # strict | balanced | autonomous
output: docs/blueprint    # nơi đặt tài liệu
language: vi              # ngôn ngữ của tài liệu
```

Tổ chức của bạn có quy định riêng (hosting, đăng nhập, người duyệt)? Viết một profile riêng, xem [docs/configuration.md](../configuration.md#own-profiles).

## 9. Công cụ dòng lệnh

Cần Node.js 22 trở lên. AI tự chạy giúp bạn, phần này dành cho người muốn chạy tay hoặc đưa vào CI. Chạy từ thư mục repo UASA:

```sh
# Kiểm tra một blueprint: trích dẫn có thật không, yêu cầu nào chưa có test, link nào hỏng
node skills/uasa/tools/check-blueprint.mjs <thư mục project>

# Thêm phần so với code: việc nào báo xong mà không có test, module nào không ai yêu cầu,
# bảng, cột, lời gọi API và mã lỗi nào có trong code mà thiết kế không nhắc tới
node skills/uasa/tools/check-blueprint.mjs <thư mục project> --code

# Xem và tạo project
node skills/uasa/tools/scaffold.mjs list
node skills/uasa/tools/scaffold.mjs new py-api ../kho-hang --description "API quản lý kho hàng"

# Vẽ sơ đồ từ file mô tả, ra SVG và HTML
node skills/uasa/tools/diagram.mjs docs/diagrams/dat-lich.json

# Thay đổi này nên đọc kỹ chỗ nào trước (so với nhánh main)
node skills/uasa/tools/change-risk.mjs <thư mục project>

# Kiểm tra pipeline, Dockerfile, Kubernetes, Terraform
node skills/uasa/tools/delivery-check.mjs <thư mục project>

# Migration nào làm khoá bảng, mất dữ liệu hoặc làm hỏng bản đang chạy
node skills/uasa/tools/migration-check.mjs <thư mục project> --since main

# 99,9 % cho phép hỏng bao lâu, cảnh báo ở ngưỡng nào
node skills/uasa/tools/slo.mjs 99.9 --per-hour 500

# File nào hay sửa và phức tạp nhất
node skills/uasa/tools/hotspots.mjs <thư mục project>

# Nên làm gì tiếp; thêm --facts để xem nó đã nhìn thấy gì
node skills/uasa/tools/radar.mjs <thư mục project>
```

`new` không bao giờ ghi đè: vướng một file thì không ghi gì cả. Đầy đủ: [docs/tools.md](../tools.md).

## 10. Khi có trục trặc

| Hiện tượng | Cách xử lý |
|---|---|
| AI không dùng UASA | mở phiên mới sau khi cài; gọi đích danh skill; với Codex nên luôn gọi đích danh |
| Báo thiếu skill `uasa` bên cạnh | cài đủ các skill bằng `install.sh`, đừng chép lẻ |
| Claude Code hỏi quyền đọc file của skill | cho phép một lần, hoặc cho phép hẳn theo [hướng dẫn](../../skills/uasa/adapters/claude.md) |
| Radar đề xuất thứ đã có rồi | nói cho AI biết; `radar.mjs --facts` cho thấy nó đã nhìn thấy gì |
| Quá nhiều skill | chỉ cài riêng thư mục `uasa` cũng đủ, vì skill này bao trùm tất cả |
| Tài liệu quá dài | nói "làm bản nhỏ, một trang thôi" |
| Hỏi quá nhiều hoặc quá ít | đổi `policy` trong `uasa.yaml` |
| Project mới báo đỏ ngay | đọc thông báo: thường là thiếu công cụ. Với Rails, "Ruby có lỗ hổng" là cảnh báo thật, hãy nâng Ruby |
| Hook của project không chạy | mở phiên ngay trong thư mục project và chấp nhận tin cậy; hook cần Node.js |
| Hook không cho AI kết thúc | kiểm tra đang đỏ; sau ba lần liên tiếp nó tự cho qua kèm cảnh báo |

Thêm câu hỏi: [docs/faq.md](../faq.md).
