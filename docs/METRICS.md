# Metric definitions
All metrics are defined once in `data/platform.json → metrics` and computed from the order ledger.
| Metric | Formula | Better |
|---|---|---|
| Website return rate | Returns ÷ delivered website orders | Lower |
| Never delivered | Undelivered ÷ shipped | Lower |
| COD orders never delivered | Undelivered COD ÷ shipped COD (website) | Lower |
| Profit margin | (Profit before ads − ad spend) ÷ sales kept | Higher |
| Profit per ₹1 of ads | Profit before ads ÷ ad spend | Higher |
| Repeat-customer share | Repeat-customer orders ÷ all orders (website) | Higher |
| Returns that come back unused | Grade-A returns ÷ returns | Lower |
| Returns with a clear reason | Classified returns ÷ returns (website) | Higher |
| Damaged in delivery | Damage returns ÷ delivered | Lower |
| Sales kept a week | Sales after returns and undelivered ÷ weeks | Higher |
| Stock-out days | Entered by Operations | Lower |
Custom metrics: any measure ÷ any measure (or per week / total), scoped by channel, product and payment.
Sample cost inputs until Finance shares actuals: product cost 50% of price, shipping ₹85, pickup ₹140–180, QC ₹45, repair ₹120, 40% discount on damaged units, payment 2%, COD ₹35, Amazon 20%, Myntra 28%.
