# Resource API v0.55

Same authenticated session cookie, CSRF header and Idempotency-Key protocol as v0.50. All commands POST JSON to `/api/resources/{command}`. GET `/api/resources/{collection}` returns scoped list; never send tenant from client. IDs are UUIDs. Quantities in requests are decimal base units (max 3 decimals); qty, load, capacity, minimum and related quantities in response rows are integer thousandths. Values and prices are integer rupiah. Status transitions require editor permission; list requires viewer or editor. Dependencies must be enabled. Failed mutation rolls back.

| Collection | Command | Body |
|---|---|---|
| machines | machine | outlet,name,kind (washer/dryer),capacity (kg) |
| batches | batch | machine,orders[] |
| batches | batch-finish | id |
| tags | tag | order,name,condition |
| tags | tag-status | id,status(recorded/packed/issue),note |
| delivery | delivery | order,kind(pickup/delivery),courier,address,due(ISO) |
| delivery | delivery-status | id,status(enroute/done/cancelled),proof (required for done) |
| inventory | item | outlet,sku,name,unit,minimum |
| inventory / ledger | adjust | item,qty(signed),value(total for positive receipt),reason |
| consumption | consume | item,batch,qty(positive) |
| transfers | transfer | source,target,qty |
| transfers | transfer-status | id,status(sent/received/cancelled) |
| counts | count | item,actual,reason |
| counts | count-status | id,status(posted/cancelled),value(required for increases from zero) |
| suppliers | supplier | outlet,name,phone |
| purchase | purchase | supplier,lines[{item,qty,price}] |
| purchase | purchase-status | id,status(submitted/approved/cancelled) |
| purchase | receipt | id,lines[{item,qty}] |
| maintenance | maintenance | machine,due,note,estimate |
| maintenance | maintenance-status | id,status(active/done/cancelled),actual(required for done) |

Data lifecycle: batch completion advances orders atomically, manual stage changes blocked during active batch/delivery, delivery completion records order handover and invokes commercial completion. Stock transfers remove exact allocated value before destination receipt. Receipt uses cumulative rounded PO line cost to prevent split receipt rounding drift. Inventory balance and stock movement are updated in same transaction. Audit contains operation inputs, outbox contains topic/reference only; no external delivery worker. No automatic GL posting. All new resource tables and indexes created on open, no destructive migration.
