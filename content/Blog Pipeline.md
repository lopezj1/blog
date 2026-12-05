---
type: moc
---
# Blog Pipeline

## Draft
```dataview
table description from "content/Posts" where status = "draft"
```

## In Progress
```dataview
table description from "content/Posts" where status = "in-progress"
```

## Published
```dataview
table date, description from "content/Posts" where publish = true
sort date desc
```
