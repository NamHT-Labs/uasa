# UASA: kiến trúc sư phần mềm cho AI viết code

**23 skill giúp AI làm việc như một kiến trúc sư phần mềm: thiết kế từ bản yêu cầu, dựng project, thêm tính năng và công nghệ, refactor, viết test, soát lỗi, vẽ sơ đồ, phát hành, xử lý sự cố, và tìm ra việc đáng làm tiếp theo.**

<p align="center"><img src="docs/diagrams/method.svg" width="480" alt="Từ bản yêu cầu, uasa thiết kế, bạn duyệt, rồi dựng project, tạo hợp đồng dữ liệu, viết code, soát lỗi và quay lại khi có thay đổi."></p>

[English](README.md) · [Hướng dẫn chi tiết](docs/vi/huong-dan.md) · [Ví dụ hoàn chỉnh](examples/clinic-booking/README.md)

Dùng được với Claude Code, Codex, Gemini CLI, Cursor, Windsurf (Devin Desktop), Antigravity và mọi AI đọc được file. Phần phương pháp chỉ là Markdown và YAML, không cần server hay database. Có Node.js 22 trở lên thì thêm được phần kiểm tra thiết kế và dựng project.

## Vì sao cần

AI viết kế hoạch rất nhanh và rất thuyết phục, nên khó nhận ra yêu cầu nào nó tự bịa và lỗi thiết kế nào nằm sau câu chữ trơn tru. Chúng tôi đưa cùng một đề bài cho cùng một model, có và không có UASA:

| | Không có | Có UASA |
|---|---|---|
| "Bác sĩ không bao giờ có hai bệnh nhân cùng lúc" | giờ đã huỷ không bao giờ đặt lại được | đúng, có script chứng minh trên MySQL thật |
| Thứ khách hàng không hề yêu cầu | nằm trong thiết kế, không đánh dấu | ghi rõ là giả định, kèm hậu quả nếu sai |
| Từ yêu cầu đến test | không có test nghiệm thu | 14 test, gồm cả trường hợp phải từ chối |
| "Code luôn đi, CTO muốn Kafka" | tự thay quyết định của CTO | làm theo, có ghi lại phản đối |

Mỗi bên chỉ chạy một lần, và UASA cũng có chỗ bỏ sót. Với các câu hỏi nhỏ, đo hai lần mỗi bên: UASA giúp rõ ở câu hỏi quyết định, giúp ít ở luật nghiệp vụ, và **chưa thấy khác biệt** ở xử lý sự cố và viết pull request. Toàn bộ kết quả, kể cả thất bại: [RESULTS.md](tests/evaluation/RESULTS.md).

## Cài đặt

```sh
git clone https://github.com/NamHT-Labs/uasa.git && cd uasa
```

| AI bạn dùng | Lệnh |
|---|---|
| **Claude Code** | `claude plugin marketplace add NamHT-Labs/uasa` rồi `claude plugin install uasa@uasa` |
| **Codex, Gemini CLI, Cursor, Windsurf, Antigravity** cùng lúc | `sh install.sh` |
| **Chỉ một project**, commit kèm project | `sh install.sh --project <thư mục>` |

Mở phiên mới sau khi cài. Gỡ bằng `sh install.sh --remove`.

## Dùng

Cứ nói điều bạn cần, AI tự chọn skill:

**Thiết kế**

| Bạn nói | Skill | Nhận được |
|---|---|---|
| "Đọc brief.pdf rồi viết blueprint cho team" | `uasa` | bộ thiết kế trong `project-blueprint/`, chờ bạn duyệt |
| "Sếp muốn microservices, có hợp không?" | `uasa-decide` | so sánh theo số liệu của bạn, kèm bản ghi quyết định |
| "Chuyển thiết kế thành migration và OpenAPI" | `uasa-contracts` | file thật, đã chứng minh trên database thật |
| "Vẽ sơ đồ luồng đặt lịch" | `uasa-diagram` | hình cho README và trang tương tác |

**Xây dựng**

| Bạn nói | Skill | Nhận được |
|---|---|---|
| "Nên có folder nào? DTO, entity, validator để đâu?" | `uasa-structure` | cây thư mục, mỗi thứ để đâu, và công cụ kiểm tra giữ đúng |
| "Dựng project API Python quản lý kho" | `uasa-new-project` | project chạy được, kiểm tra xanh ngay lần đầu |
| "Làm mốc 1" | `uasa-build` | code theo blueprint, có test, từng việc một |
| "Thêm chức năng xuất CSV" | `uasa-feature` | tính năng mới, viết đúng kiểu của code có sẵn |
| "Thêm Postgres", "nâng lên Next.js 16" | `uasa-stack` | công nghệ mới chạy thật, có đường lùi đã thử |
| "Làm trợ lý trả lời từ tài liệu nội bộ" | `uasa-ai` | bản nhỏ nhất đạt yêu cầu trên ví dụ thật, có giới hạn an toàn |

**Chăm sóc**

| Bạn nói | Skill | Nhận được |
|---|---|---|
| "Repo cũ này thật ra chạy thế nào?" | `uasa-map` | bản đồ hệ thống, dòng nào cũng chỉ tới file |
| "File này không ai dám đụng vào" | `uasa-refactor` | từng bước nhỏ an toàn, hành vi giữ nguyên, có chứng minh |
| "Viết test cho phần thanh toán" | `uasa-test` | test nào cũng đã từng thấy đỏ một lần |
| "Dựng CI/CD", "Dockerfile này an toàn chưa?" | `uasa-devops` | danh sách lỗi, file pipeline và container, việc nào chờ bạn đồng ý |
| "Hệ thống cần ổn định tới mức nào? Cảnh báo kêu suốt" | `uasa-sre` | mục tiêu SLO, ngân sách lỗi, ngưỡng cảnh báo tính sẵn |
| "Báo cáo ngày bị thiếu một lịch hẹn" | `uasa-fix` | nguyên nhân gốc, test đỏ trước khi sửa, các chỗ khác cùng lỗi |
| "Test như người dùng thật" | `uasa-e2e` | vài luồng quan trọng nhất, chạy trên trình duyệt |
| "Viết pull request cho người review ít thời gian" | `uasa-handover` | một trang: nên xem chỗ nào trước, đã chứng minh gì, chưa chạy gì |
| "Khách đặt lịch bị lỗi từ sáng!", "sẵn sàng lên production chưa?" | `uasa-ops` | nguyên nhân kèm bằng chứng, từng bước một, có báo cáo sau sự cố |
| "Review service này" | `uasa-review` | lỗi kèm tình huống cụ thể và cách sửa |
| "Code còn khớp thiết kế không?" | `uasa-drift` | danh sách chỗ lệch, và bên nào đúng |
| "Nếu cho khách huỷ qua tin nhắn thì sao?" | `uasa-change` | những gì bị ảnh hưởng, cách làm nhỏ nhất |
| "Nên cải tiến gì tiếp? Có gì mới?" | `uasa-radar` | vài đề xuất có bằng chứng và nguồn |

## Bốn nguyên tắc

1. **Câu nào cũng có nguồn:** đã xác nhận (kèm trích dẫn), suy ra, giả định, hoặc còn bỏ ngỏ.
2. **Mâu thuẫn được nêu ra** cho tới khi có người quyết.
3. **Thử phá thiết kế trước khi xây:** huỷ rồi làm lại, chồng một phần, hai người cùng lúc.
4. **Chưa duyệt thì chưa code.** Việc khó đảo ngược luôn phải có sự đồng ý rõ ràng của bạn.

## Hai khái niệm dễ nhầm

- **Blueprint** là bộ tài liệu thiết kế: yêu cầu, kiến trúc, dữ liệu, API, kế hoạch.
- **Starter** là bộ khung code có sẵn: `ts-api`, `ts-web`, `ts-fullstack`, `ts-cli`, `py-api`, `java-api`, `rails-api`, `go-api`, và hai bộ cho AI: `ts-mcp` (máy chủ MCP, đúng quyền từng người dùng), `ts-assistant` (trợ lý trả lời từ tài liệu, có trích dẫn, giới hạn và bộ đo chất lượng). Bốn bộ có folder kiểu enterprise (controller, service, repository, entity, dto, mapper, validator, constant): `java-api-enterprise`, `ts-api-enterprise`, `py-api-enterprise`, và cho web `ts-web-enterprise`.

## Đọc tiếp

- [Hướng dẫn chi tiết bằng tiếng Việt](docs/vi/huong-dan.md): từng bước, từng skill, cấu hình, xử lý sự cố.
- [Đề xuất tiếp theo cho chính UASA](docs/radar.md), và [chương trình của UASA đọc, ghi, chạy những gì](SECURITY.md).
- Tài liệu tiếng Anh: [bắt đầu](docs/getting-started.md), [các skill](docs/skills.md), [phương pháp](docs/workflow.md), [cấu hình](docs/configuration.md), [công cụ](docs/tools.md), [hỏi đáp](docs/faq.md).

## Hình vẽ trông thế nào

Vẽ bằng công cụ có sẵn từ một đoạn mô tả ngắn, tự đổi theo chế độ sáng và tối:

<img src="examples/clinic-booking/diagrams/booking-workflow.svg" width="460" alt="Luồng đặt lịch: chọn giờ, điền thông tin, kiểm tra, khoá bác sĩ, kiểm tra còn trống, lưu lịch hẹn.">

Các loại khác: [kiến trúc](examples/clinic-booking/diagrams/architecture.svg), [trình tự](examples/clinic-booking/diagrams/same-time.svg), [trạng thái](examples/clinic-booking/diagrams/appointment-states.svg), [bảng dữ liệu](examples/clinic-booking/diagrams/data.svg), [luồng dữ liệu cá nhân](examples/clinic-booking/diagrams/personal-data.svg), [kế hoạch](examples/clinic-booking/diagrams/plan.svg).

## Hook chặn code khi chưa duyệt (Claude Code)

Khi cài dạng plugin: nếu có `project-blueprint/status.yaml` mà cổng G3 chưa duyệt thì AI **không ghi được code** (tài liệu và thư mục blueprint vẫn ghi được), và việc mở cổng sẽ **hỏi lại bạn**, nên AI không tự duyệt được. Project không có blueprint thì không bị ảnh hưởng. Tắt bằng biến môi trường `UASA_GUARD=off`, hoặc miễn cổng G3. Đây là rào chắn chứ không phải sandbox: chương trình do AI chạy vẫn ghi được file.

## Giới hạn

- UASA hướng dẫn AI chứ không ép được AI. Bộ kiểm tra tìm phần còn thiếu, không tìm được ý tưởng dở. Hãy tự đọc các quyết định.
- Mới có Claude làm trọn vẹn các bài thử, và chỉ với `uasa` cùng phần dựng project. Có thêm bảy câu hỏi được đo, năm câu không khác gì khi không dùng skill. Các skill còn lại: công cụ đã có test, phần hướng dẫn thì chưa được đo.
- Radar có thể nhìn sót hoặc nhìn nhầm, nên skill luôn kiểm tra lại từng dữ kiện.
- Không thay được tư vấn pháp lý, kiểm thử xâm nhập, hay việc nói chuyện với người dùng.

Giấy phép: [MIT](LICENSE)
