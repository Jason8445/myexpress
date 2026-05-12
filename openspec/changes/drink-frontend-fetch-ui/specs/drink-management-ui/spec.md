## ADDED Requirements

### Requirement: Homepage with separated drink workflows
系統 SHALL 提供單一首頁，並清楚區分搜尋飲料、新增飲料、顯示全部飲料，以及顯示搜尋結果或價格趨勢的區塊。版面在桌機與手機上都 SHALL 保持可讀性。

#### Scenario: Initial page load
- **WHEN** 使用者開啟首頁
- **THEN** 頁面 SHALL 顯示搜尋、新增、顯示全部與結果/趨勢的明確區塊
- **THEN** 這些區塊在窄螢幕與寬螢幕上都 SHALL 可正常使用

### Requirement: Display all current drinks
當使用者要求顯示全部時，系統 SHALL 顯示目前 2026 年可售的所有飲料項目。

#### Scenario: Show all action
- **WHEN** 使用者啟動顯示全部功能
- **THEN** 系統 SHALL 顯示目前 2026 年的每一筆飲料資料

### Requirement: Search drinks by product name
系統 SHALL 允許使用者依商品名稱搜尋飲料資料，並顯示相符結果。

#### Scenario: Exact product search
- **WHEN** 使用者輸入完整商品名稱並搜尋
- **THEN** 系統 SHALL 顯示相符的飲料資料

### Requirement: Fuzzy search by partial product name
系統 SHALL 允許使用者以部分商品名稱搜尋，並顯示相符結果。

#### Scenario: Partial product search
- **WHEN** 使用者輸入商品名稱的一部分並搜尋
- **THEN** 系統 SHALL 顯示商品名稱包含該文字的資料列

### Requirement: Insert a new drink record
系統 SHALL 允許使用者提交 date、product、price，以建立新的飲料資料列。

#### Scenario: Valid insert
- **WHEN** 使用者提交有效的 date、product、price
- **THEN** 系統 SHALL 儲存該資料列並顯示成功結果

### Requirement: Prevent duplicate drink records for the same date and product
當另一筆資料已存在相同的 date 與 product 時，系統 SHALL 拒絕新的飲料資料列，不論 price 是否不同。

#### Scenario: Duplicate date and product insert
- **WHEN** 使用者提交一筆 date 與既有資料相同的飲料資料
- **THEN** 系統 SHALL 不插入該資料列
- **AND** 系統 SHALL 顯示非 JSON 的文字回應，說明資料已存在

#### Scenario: Same date and product with different price
- **WHEN** 使用者提交一筆 date 與既有資料相同但 price 不同的飲料資料
- **THEN** 系統 SHALL 不插入該資料列
- **AND** 系統 SHALL 保持既有資料不變

### Requirement: Delete a drink record
系統 SHALL 允許使用者從資料庫刪除一筆已選定的飲料資料列。

#### Scenario: Successful delete
- **WHEN** 使用者要求刪除一筆已存在的飲料資料列
- **THEN** 系統 SHALL 從資料庫移除該資料列
- **AND** 系統 SHALL 顯示成功結果

### Requirement: Show price variation for same product
系統 SHALL 顯示同商品名稱飲料的歷史價格變化，並依日期排序，表現形式可以是表格或圖表。

#### Scenario: Product history view
- **WHEN** 使用者搜尋一個跨多個日期有多筆資料的商品
- **THEN** 系統 SHALL 依日期順序顯示相符資料
- **AND** 系統 SHALL 以表格或圖表呈現價格變化
