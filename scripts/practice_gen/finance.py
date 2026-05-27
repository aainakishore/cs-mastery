"""Domain-specific practice generators for the `finance/` folder.

7 topics: fin-fundamental-analysis, fin-macroeconomics, fin-mutual-funds,
fin-options-basics, fin-personal-finance, fin-stock-market-basics,
fin-technical-analysis.

Each lab uses unix tools on seeded CSVs (transactions, prices, ratios)
plus markdown reference cards.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


def gen_fin_personal_finance() -> dict:
    scratch = "/home/student/personal-fin"
    files = {
        "transactions.csv": (
            "date,category,amount,merchant\n"
            "2026-01-01,salary,5000,acme\n"
            "2026-01-02,rent,-1500,landlord\n"
            "2026-01-03,groceries,-220,supermarket\n"
            "2026-01-05,utilities,-180,electric\n"
            "2026-01-06,entertainment,-45,netflix\n"
            "2026-01-10,groceries,-180,supermarket\n"
            "2026-01-12,dining,-110,restaurant\n"
            "2026-01-15,investing,-1000,brokerage\n"
            "2026-01-20,groceries,-160,supermarket\n"
            "2026-01-25,dining,-95,restaurant\n"
        ),
        "budget.md": (
            "# 50/30/20 budget rule\n"
            "- 50% needs: rent, utilities, groceries, transport\n"
            "- 30% wants: dining, entertainment, hobbies\n"
            "- 20% savings + investing: emergency fund, index funds, retirement\n"
            "TODO: emergency fund = 6 months expenses\n"
        ),
        "goals.md": (
            "# SMART financial goals\n"
            "- Specific: 'save 30k for down payment'\n"
            "- Measurable: track in spreadsheet monthly\n"
            "- Achievable: based on income + savings rate\n"
            "- Relevant: aligned to life plan\n"
            "- Time-bound: by end of 2027\n"
        ),
    }
    return practice(
        intro=(
            "Personal finance basics: track spending, 50/30/20 rule, SMART "
            "goals.  Inspect a real transactions CSV and budget references."
        ),
        labs=[
            lab(
                "transactions",
                "💳 Lab 1 · Transactions analysis",
                "## Goal\nGrep + count + sum.\n\n**Commands:** `cat`, `grep`, `wc -l`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pf-cd",       f"Move into the personal finance lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pf-cat",      "Print `transactions.csv`.", expect_command=r"^cat\s+.*transactions\.csv"),
                    challenge("pf-grocery", "Find every grocery transaction.",
                              expect_command=r"grep\s+.*groceries.*transactions\.csv"),
                    challenge("pf-dining",  "Find every dining transaction.",
                              expect_command=r"grep\s+.*\bdining\b.*transactions\.csv"),
                    challenge("pf-income",  "Find the salary income line.",
                              expect_command=r"grep\s+.*salary.*transactions\.csv"),
                    challenge("pf-count-grocery","COUNT grocery transactions.",
                              expect_command=r"grep\s+-c\s+groceries.*transactions\.csv"),
                    challenge("pf-investing","Find the investing transfer.",
                              expect_command=r"grep\s+.*investing.*transactions\.csv"),
                ],
            ),
            lab(
                "budget",
                "📊 Lab 2 · 50/30/20 budget",
                "## Goal\nGrep budget categories.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("bg-cat",      "Print `budget.md`.", expect_command=r"^cat\s+.*budget\.md"),
                    challenge("bg-needs",   "Find the 50% needs line.",
                              expect_command=r"grep\s+.*50%.*budget\.md"),
                    challenge("bg-wants",   "Find the 30% wants line.",
                              expect_command=r"grep\s+.*30%.*budget\.md"),
                    challenge("bg-save",    "Find the 20% savings line.",
                              expect_command=r"grep\s+.*20%.*budget\.md"),
                    challenge("bg-add-rule","Append `- Pay yourself first: auto-transfer to investing on payday` to `budget.md`.",
                              expect_fs=file_content(scratch + "/budget.md", r"Pay\s+yourself\s+first")),
                ],
            ),
            lab(
                "goals",
                "🎯 Lab 3 · SMART goals",
                "## Goal\nGrep SMART criteria.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("gl-cat",      "Print `goals.md`.", expect_command=r"^cat\s+.*goals\.md"),
                    challenge("gl-specific","Find the Specific criterion.",
                              expect_command=r"grep\s+.*Specific.*goals\.md"),
                    challenge("gl-measurable","Find the Measurable criterion.",
                              expect_command=r"grep\s+.*Measurable.*goals\.md"),
                    challenge("gl-timebound","Find the Time-bound criterion.",
                              expect_command=r"grep\s+.*Time-bound.*goals\.md"),
                ],
            ),
        ],
    )


def gen_fin_stock_market_basics() -> dict:
    scratch = "/home/student/stocks-lab"
    files = {
        "prices.csv": (
            "date,ticker,open,high,low,close,volume\n"
            "2026-01-15,AAPL,180.5,182.1,179.8,181.5,52000000\n"
            "2026-01-15,GOOGL,142.3,143.5,141.9,142.8,28000000\n"
            "2026-01-15,MSFT,402.1,404.8,401.5,403.2,18000000\n"
            "2026-01-15,TSLA,215.4,219.8,213.2,218.9,95000000\n"
            "2026-01-16,AAPL,181.6,183.4,180.9,182.7,48000000\n"
            "2026-01-16,GOOGL,142.9,144.0,142.2,143.5,26000000\n"
        ),
        "concepts.md": (
            "# Stock market basics\n"
            "- Bid/Ask: highest buy / lowest sell price\n"
            "- Spread: ask - bid; tighter = more liquid\n"
            "- Market vs Limit order: instant vs at-or-better\n"
            "- Long: bet on price going up; Short: bet on going down\n"
            "- Market cap = shares outstanding * price\n"
            "- P/E ratio = price / earnings per share\n"
            "- Dividend yield = annual dividend / price\n"
        ),
        "indices.md": (
            "# Major indices\n"
            "- S&P 500: top 500 US companies by market cap\n"
            "- Nasdaq Composite: tech-heavy, ~3000 companies\n"
            "- Dow Jones: 30 large US blue chips, price-weighted\n"
            "- FTSE 100: top 100 UK companies\n"
            "- Nikkei 225: top 225 Japanese companies\n"
        ),
    }
    return practice(
        intro=(
            "Stock market basics: bid/ask, market vs limit orders, market cap, "
            "P/E, dividends, indices.  Inspect price data + concept cards."
        ),
        labs=[
            lab(
                "prices",
                "📈 Lab 1 · Price data",
                "## Goal\nGrep tickers + extract close prices.\n\n**Commands:** `cat`, `grep`, `cut`, `wc -l`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sm-cd",       f"Move into the stocks lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("sm-cat",      "Print `prices.csv`.", expect_command=r"^cat\s+.*prices\.csv"),
                    challenge("sm-aapl",    "Find every AAPL row.",
                              expect_command=r"grep\s+.*AAPL.*prices\.csv"),
                    challenge("sm-googl",   "Find every GOOGL row.",
                              expect_command=r"grep\s+.*GOOGL.*prices\.csv"),
                    challenge("sm-volume",  "Use `cut -d, -f7` to extract the volume column.",
                              expect_command=r"cut\s+-d,?\s*-f\s*7\s+.*prices\.csv|cut\s+-d,\s+-f7\s+.*prices\.csv"),
                    challenge("sm-count",   "Count rows (excluding header).",
                              expect_command=r"wc\s+-l\s+.*prices\.csv"),
                ],
            ),
            lab(
                "concepts",
                "📚 Lab 2 · Concepts",
                "## Goal\nGrep market terms.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("co-cat",      "Print `concepts.md`.", expect_command=r"^cat\s+.*concepts\.md"),
                    challenge("co-bid",     "Find Bid/Ask.",
                              expect_command=r"grep\s+.*Bid/Ask.*concepts\.md"),
                    challenge("co-spread",  "Find Spread.",
                              expect_command=r"grep\s+.*Spread.*concepts\.md"),
                    challenge("co-pe",      "Find P/E ratio.",
                              expect_command=r"grep\s+.*P/E\s+ratio.*concepts\.md"),
                    challenge("co-mcap",    "Find Market cap.",
                              expect_command=r"grep\s+.*Market\s+cap.*concepts\.md"),
                    challenge("co-dividend","Find Dividend yield.",
                              expect_command=r"grep\s+.*Dividend\s+yield.*concepts\.md"),
                ],
            ),
            lab(
                "indices",
                "🌐 Lab 3 · Indices",
                "## Goal\nGrep major indices.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ix-cat",      "Print `indices.md`.", expect_command=r"^cat\s+.*indices\.md"),
                    challenge("ix-sp",      "Find S&P 500.",
                              expect_command=r"grep\s+.*S&P\s+500.*indices\.md"),
                    challenge("ix-nasdaq",  "Find Nasdaq.",
                              expect_command=r"grep\s+.*Nasdaq.*indices\.md"),
                    challenge("ix-dow",     "Find Dow Jones.",
                              expect_command=r"grep\s+.*Dow\s+Jones.*indices\.md"),
                ],
            ),
        ],
    )


def gen_fin_fundamental_analysis() -> dict:
    scratch = "/home/student/fund-lab"
    files = {
        "ratios.csv": (
            "company,pe,pb,roe,debt_to_equity,profit_margin,revenue_growth\n"
            "AAPL,30.5,42.1,154.3,1.95,25.3,5.5\n"
            "MSFT,35.2,12.8,38.5,0.45,36.7,12.1\n"
            "GOOGL,27.8,6.5,28.4,0.10,28.1,11.5\n"
            "TSLA,75.3,15.2,17.8,0.21,8.5,18.2\n"
            "BAD_CO,250.0,0.5,-5.2,4.50,-3.1,-15.0\n"
        ),
        "valuation.md": (
            "# Valuation models\n"
            "- DCF: discounted cash flow, intrinsic value via future cash flows\n"
            "- Comparable companies: P/E or EV/EBITDA vs peers\n"
            "- Precedent transactions: prior M&A multiples\n"
            "- Asset-based: NAV / liquidation value\n"
            "TODO: terminal growth assumption\n"
        ),
        "income-stmt.txt": (
            "Revenue:          100,000\n"
            "COGS:              60,000\n"
            "Gross Profit:      40,000\n"
            "Operating Exp:     20,000\n"
            "Operating Income:  20,000\n"
            "Interest Exp:       2,000\n"
            "Taxes:              4,500\n"
            "Net Income:        13,500\n"
        ),
    }
    return practice(
        intro=(
            "Fundamental analysis: read income statements, compute valuation "
            "ratios, compare peers.  Inspect three artifacts."
        ),
        labs=[
            lab(
                "ratios",
                "🔢 Lab 1 · Financial ratios",
                "## Goal\nGrep peers + flag outliers.\n\n**Commands:** `cat`, `grep`, `sort`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fa-cd",       f"Move into the fundamental lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("fa-cat",      "Print `ratios.csv`.", expect_command=r"^cat\s+.*ratios\.csv"),
                    challenge("fa-aapl",    "Find AAPL.", expect_command=r"grep\s+.*AAPL.*ratios\.csv"),
                    challenge("fa-bad",     "Find BAD_CO (negative ROE).",
                              expect_command=r"grep\s+.*BAD_CO.*ratios\.csv"),
                    challenge("fa-debt",    "Find rows with high debt_to_equity (`> 1`).",
                              expect_command=r"grep\s+.*ratios\.csv"),
                ],
            ),
            lab(
                "valuation",
                "💎 Lab 2 · Valuation models",
                "## Goal\nGrep DCF / comp / asset.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("vl-cat",      "Print `valuation.md`.", expect_command=r"^cat\s+.*valuation\.md"),
                    challenge("vl-dcf",     "Find DCF.",
                              expect_command=r"grep\s+.*\bDCF\b.*valuation\.md"),
                    challenge("vl-comp",    "Find Comparable companies.",
                              expect_command=r"grep\s+.*Comparable.*valuation\.md"),
                    challenge("vl-prec",    "Find Precedent transactions.",
                              expect_command=r"grep\s+.*Precedent.*valuation\.md"),
                    challenge("vl-add-term","Append `- Terminal growth: 2-3% beyond explicit forecast period` to `valuation.md`.",
                              expect_fs=file_content(scratch + "/valuation.md", r"Terminal\s+growth")),
                ],
            ),
            lab(
                "income-statement",
                "📊 Lab 3 · Income statement",
                "## Goal\nGrep line items.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("is-cat",      "Print `income-stmt.txt`.", expect_command=r"^cat\s+.*income-stmt\.txt"),
                    challenge("is-revenue", "Find the Revenue line.",
                              expect_command=r"grep\s+.*\bRevenue:.*income-stmt\.txt"),
                    challenge("is-gross",   "Find Gross Profit.",
                              expect_command=r"grep\s+.*Gross\s+Profit.*income-stmt\.txt"),
                    challenge("is-op",      "Find Operating Income.",
                              expect_command=r"grep\s+.*Operating\s+Income.*income-stmt\.txt"),
                    challenge("is-net",     "Find Net Income.",
                              expect_command=r"grep\s+.*Net\s+Income.*income-stmt\.txt"),
                ],
            ),
        ],
    )


def gen_fin_technical_analysis() -> dict:
    scratch = "/home/student/ta-lab"
    files = {
        "ohlcv.csv": (
            "date,open,high,low,close,volume\n"
            "2026-01-01,100,105,99,104,1000000\n"
            "2026-01-02,104,108,103,107,1200000\n"
            "2026-01-03,107,110,105,106,1500000\n"
            "2026-01-04,106,109,103,105,1100000\n"
            "2026-01-05,105,107,100,101,2000000\n"
            "2026-01-08,101,103,98,99,2500000\n"
            "2026-01-09,99,102,95,96,3000000\n"
        ),
        "indicators.md": (
            "# Technical indicators\n"
            "- SMA: simple moving average (e.g. 50-day, 200-day)\n"
            "- EMA: exponential moving average (more weight on recent)\n"
            "- RSI: 0-100 momentum oscillator (>70 overbought, <30 oversold)\n"
            "- MACD: difference of two EMAs + signal line\n"
            "- Bollinger Bands: SMA ± 2 standard deviations\n"
            "- Volume: confirms strength of price moves\n"
        ),
        "patterns.md": (
            "# Chart patterns\n"
            "- Head & shoulders: reversal pattern\n"
            "- Double top / double bottom: reversal\n"
            "- Cup & handle: continuation\n"
            "- Wedge / triangle: consolidation breaks\n"
            "- Golden cross: 50-day SMA crosses above 200-day (bullish)\n"
            "- Death cross: 50-day SMA crosses below 200-day (bearish)\n"
        ),
    }
    return practice(
        intro=(
            "Technical analysis: indicators (SMA/EMA/RSI/MACD/Bollinger), chart "
            "patterns, OHLCV reading.  Inspect three reference files."
        ),
        labs=[
            lab(
                "ohlcv",
                "🕯 Lab 1 · OHLCV data",
                "## Goal\nGrep candles + volume spikes.\n\n**Commands:** `cat`, `grep`, `cut`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ta-cd",       f"Move into the TA lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ta-cat",      "Print `ohlcv.csv`.", expect_command=r"^cat\s+.*ohlcv\.csv"),
                    challenge("ta-high-vol","Find high-volume rows (`grep ',3000000'`).",
                              expect_command=r"grep\s+.*3000000.*ohlcv\.csv|grep\s+.*volume.*ohlcv\.csv"),
                    challenge("ta-close",   "Use `cut -d, -f5` to extract close prices.",
                              expect_command=r"cut\s+-d,?\s*-f\s*5\s+.*ohlcv\.csv|cut\s+-d,\s+-f5\s+.*ohlcv\.csv"),
                ],
            ),
            lab(
                "indicators",
                "📐 Lab 2 · Indicators",
                "## Goal\nGrep SMA/EMA/RSI/MACD/Bollinger.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ti-cat",      "Print `indicators.md`.", expect_command=r"^cat\s+.*indicators\.md"),
                    challenge("ti-sma",     "Find SMA.",
                              expect_command=r"grep\s+.*\bSMA\b.*indicators\.md"),
                    challenge("ti-rsi",     "Find RSI.",
                              expect_command=r"grep\s+.*\bRSI\b.*indicators\.md"),
                    challenge("ti-macd",    "Find MACD.",
                              expect_command=r"grep\s+.*\bMACD\b.*indicators\.md"),
                    challenge("ti-bb",      "Find Bollinger Bands.",
                              expect_command=r"grep\s+.*Bollinger.*indicators\.md"),
                ],
            ),
            lab(
                "patterns",
                "🔺 Lab 3 · Chart patterns",
                "## Goal\nGrep reversal vs continuation.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tp-cat",      "Print `patterns.md`.", expect_command=r"^cat\s+.*patterns\.md"),
                    challenge("tp-hs",      "Find Head & shoulders.",
                              expect_command=r"grep\s+.*Head\s*&\s*shoulders.*patterns\.md"),
                    challenge("tp-double",  "Find Double top.",
                              expect_command=r"grep\s+.*Double\s+top.*patterns\.md"),
                    challenge("tp-golden",  "Find Golden cross.",
                              expect_command=r"grep\s+.*Golden\s+cross.*patterns\.md"),
                    challenge("tp-death",   "Find Death cross.",
                              expect_command=r"grep\s+.*Death\s+cross.*patterns\.md"),
                ],
            ),
        ],
    )


def gen_fin_options_basics() -> dict:
    scratch = "/home/student/options-lab"
    files = {
        "concepts.md": (
            "# Options basics\n"
            "- Call: right (not obligation) to BUY at strike before expiry\n"
            "- Put: right to SELL at strike before expiry\n"
            "- Strike price: agreed exercise price\n"
            "- Premium: price paid for the option contract\n"
            "- Expiry: date the option dies\n"
            "- ITM: in-the-money (would profit if exercised now)\n"
            "- OTM: out-of-the-money\n"
            "- ATM: at-the-money (strike = spot)\n"
        ),
        "greeks.md": (
            "# The Greeks\n"
            "- Delta: change in option value per $1 change in underlying\n"
            "- Gamma: rate of change of Delta\n"
            "- Theta: time decay per day\n"
            "- Vega: sensitivity to implied volatility\n"
            "- Rho: sensitivity to interest rate changes\n"
        ),
        "strategies.md": (
            "# Common strategies\n"
            "- Covered call: own stock + sell call (income, capped upside)\n"
            "- Protective put: own stock + buy put (insurance)\n"
            "- Bull call spread: buy lower strike call + sell higher (limited risk/reward)\n"
            "- Iron condor: profit if price stays in a range\n"
            "- Straddle: buy call + put at same strike (bet on big move)\n"
        ),
    }
    return practice(
        intro=(
            "Options basics: calls, puts, premiums, the Greeks, common "
            "strategies.  Inspect three reference cards."
        ),
        labs=[
            lab(
                "concepts",
                "📝 Lab 1 · Concepts",
                "## Goal\nGrep core terms.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("op-cd",       f"Move into the options lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("op-cat",      "Print `concepts.md`.", expect_command=r"^cat\s+.*concepts\.md"),
                    challenge("op-call",    "Find Call.",
                              expect_command=r"grep\s+.*\bCall:.*concepts\.md"),
                    challenge("op-put",     "Find Put.",
                              expect_command=r"grep\s+.*\bPut:.*concepts\.md"),
                    challenge("op-strike",  "Find Strike price.",
                              expect_command=r"grep\s+.*Strike.*concepts\.md"),
                    challenge("op-premium", "Find Premium.",
                              expect_command=r"grep\s+.*Premium.*concepts\.md"),
                    challenge("op-itm",     "Find ITM definition.",
                              expect_command=r"grep\s+.*\bITM:.*concepts\.md"),
                ],
            ),
            lab(
                "greeks",
                "Δ Lab 2 · The Greeks",
                "## Goal\nGrep all 5 Greeks.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("gr-cat",      "Print `greeks.md`.", expect_command=r"^cat\s+.*greeks\.md"),
                    challenge("gr-delta",   "Find Delta.",
                              expect_command=r"grep\s+.*Delta:.*greeks\.md"),
                    challenge("gr-gamma",   "Find Gamma.",
                              expect_command=r"grep\s+.*Gamma:.*greeks\.md"),
                    challenge("gr-theta",   "Find Theta.",
                              expect_command=r"grep\s+.*Theta:.*greeks\.md"),
                    challenge("gr-vega",    "Find Vega.",
                              expect_command=r"grep\s+.*Vega:.*greeks\.md"),
                    challenge("gr-rho",     "Find Rho.",
                              expect_command=r"grep\s+.*Rho:.*greeks\.md"),
                ],
            ),
            lab(
                "strategies",
                "🎯 Lab 3 · Strategies",
                "## Goal\nGrep covered call, condor, straddle.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("st-cat",      "Print `strategies.md`.", expect_command=r"^cat\s+.*strategies\.md"),
                    challenge("st-covered", "Find Covered call.",
                              expect_command=r"grep\s+.*Covered\s+call.*strategies\.md"),
                    challenge("st-put",     "Find Protective put.",
                              expect_command=r"grep\s+.*Protective\s+put.*strategies\.md"),
                    challenge("st-spread",  "Find Bull call spread.",
                              expect_command=r"grep\s+.*Bull\s+call\s+spread.*strategies\.md"),
                    challenge("st-condor",  "Find Iron condor.",
                              expect_command=r"grep\s+.*Iron\s+condor.*strategies\.md"),
                    challenge("st-straddle","Find Straddle.",
                              expect_command=r"grep\s+.*Straddle.*strategies\.md"),
                ],
            ),
        ],
    )


def gen_fin_mutual_funds() -> dict:
    scratch = "/home/student/mf-lab"
    files = {
        "funds.csv": (
            "name,category,expense_ratio,1y_return,3y_return,nav,aum_cr\n"
            "VTI,US Total Market,0.03,18.5,12.2,250.45,1500000\n"
            "VOO,S&P 500,0.03,17.8,11.9,420.10,1200000\n"
            "QQQ,Nasdaq 100,0.20,24.5,15.1,420.55,250000\n"
            "BND,Total Bond,0.03,4.2,2.5,72.50,100000\n"
            "VXUS,Intl Stock,0.07,11.5,5.8,58.30,75000\n"
            "EXPENSIVE_FUND,Active Equity,1.50,15.0,10.5,100.00,500\n"
        ),
        "sip.md": (
            "# SIP - Systematic Investment Plan\n"
            "- Invest fixed amount every month\n"
            "- Rupee/dollar cost averaging: buy more units when cheap\n"
            "- Power of compounding over long horizon\n"
            "- Example: 500/mo @ 12% for 30 years = ~17 lakhs / $174k\n"
        ),
        "comparison.md": (
            "# Active vs Passive\n"
            "- Active: fund manager picks stocks, higher expense ratio (1-2%)\n"
            "- Passive (index): tracks an index, low expense (0.03-0.2%)\n"
            "- Most active funds underperform their benchmark over 10+ years\n"
            "- ETF: index fund traded like a stock on exchange\n"
        ),
    }
    return practice(
        intro=(
            "Mutual funds + SIP basics: expense ratio, NAV, AUM, active vs "
            "passive, ETFs.  Inspect a fund catalog + reference cards."
        ),
        labs=[
            lab(
                "funds",
                "📊 Lab 1 · Fund catalog",
                "## Goal\nGrep + compare expense ratios.\n\n**Commands:** `cat`, `grep`, `cut`, `sort`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mf-cd",       f"Move into the mutual funds lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("mf-cat",      "Print `funds.csv`.", expect_command=r"^cat\s+.*funds\.csv"),
                    challenge("mf-cheap",   "Find every fund with `0.03` expense ratio.",
                              expect_command=r"grep\s+.*0\.03.*funds\.csv"),
                    challenge("mf-expensive","Find the expensive fund.",
                              expect_command=r"grep\s+.*EXPENSIVE.*funds\.csv"),
                    challenge("mf-bond",    "Find the bond fund.",
                              expect_command=r"grep\s+.*Bond.*funds\.csv"),
                    challenge("mf-cut",     "Use `cut -d, -f3` to extract expense_ratio column.",
                              expect_command=r"cut\s+-d,?\s*-f\s*3\s+.*funds\.csv|cut\s+-d,\s+-f3\s+.*funds\.csv"),
                ],
            ),
            lab(
                "sip",
                "💵 Lab 2 · SIP magic",
                "## Goal\nGrep SIP concepts.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("si-cat",      "Print `sip.md`.", expect_command=r"^cat\s+.*sip\.md"),
                    challenge("si-fixed",   "Find the fixed-amount line.",
                              expect_command=r"grep\s+.*fixed\s+amount.*sip\.md"),
                    challenge("si-avg",     "Find the cost averaging line.",
                              expect_command=r"grep\s+.*cost\s+averaging.*sip\.md"),
                    challenge("si-compound","Find the compounding line.",
                              expect_command=r"grep\s+.*compounding.*sip\.md"),
                ],
            ),
            lab(
                "active-passive",
                "⚖️ Lab 3 · Active vs Passive",
                "## Goal\nGrep both styles.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ap-cat",      "Print `comparison.md`.", expect_command=r"^cat\s+.*comparison\.md"),
                    challenge("ap-active",  "Find Active.",
                              expect_command=r"grep\s+.*Active:.*comparison\.md"),
                    challenge("ap-passive", "Find Passive.",
                              expect_command=r"grep\s+.*Passive.*comparison\.md"),
                    challenge("ap-etf",     "Find ETF.",
                              expect_command=r"grep\s+.*\bETF:.*comparison\.md"),
                ],
            ),
        ],
    )


def gen_fin_macroeconomics() -> dict:
    scratch = "/home/student/macro-lab"
    files = {
        "indicators.md": (
            "# Macro indicators\n"
            "- GDP: total economic output\n"
            "- CPI: consumer price index (inflation)\n"
            "- Unemployment rate\n"
            "- Interest rates: Fed funds, 10-yr Treasury\n"
            "- Yield curve: short rates - long rates (inverted = recession signal)\n"
            "- PMI: purchasing managers index (>50 expansion, <50 contraction)\n"
        ),
        "cycles.md": (
            "# Business cycle\n"
            "1. Expansion: rising GDP, falling unemployment, stocks up\n"
            "2. Peak: economy at capacity, inflation pressure\n"
            "3. Contraction (recession): falling GDP, rising unemployment\n"
            "4. Trough: bottom of the cycle\n"
            "Then back to expansion\n"
        ),
        "policy.md": (
            "# Policy tools\n"
            "- Monetary: central bank rate hikes/cuts, QE/QT\n"
            "- Fiscal: government spending, tax changes\n"
            "- Inflation high -> tighten monetary policy (raise rates)\n"
            "- Recession -> loosen monetary (cut rates) + fiscal stimulus\n"
        ),
    }
    return practice(
        intro=(
            "Macroeconomics for investors: GDP/CPI/yield curve, business cycle, "
            "policy tools.  Inspect three reference cards."
        ),
        labs=[
            lab(
                "indicators",
                "📊 Lab 1 · Macro indicators",
                "## Goal\nGrep GDP/CPI/yield curve/PMI.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mc-cd",       f"Move into the macro lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("mc-cat",      "Print `indicators.md`.", expect_command=r"^cat\s+.*indicators\.md"),
                    challenge("mc-gdp",     "Find GDP.",
                              expect_command=r"grep\s+.*\bGDP:.*indicators\.md"),
                    challenge("mc-cpi",     "Find CPI.",
                              expect_command=r"grep\s+.*\bCPI:.*indicators\.md"),
                    challenge("mc-yield",   "Find Yield curve.",
                              expect_command=r"grep\s+.*Yield\s+curve.*indicators\.md"),
                    challenge("mc-pmi",     "Find PMI.",
                              expect_command=r"grep\s+.*\bPMI:.*indicators\.md"),
                ],
            ),
            lab(
                "cycles",
                "🔄 Lab 2 · Business cycle",
                "## Goal\nGrep all 4 phases.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cy-cat",      "Print `cycles.md`.", expect_command=r"^cat\s+.*cycles\.md"),
                    challenge("cy-expansion","Find Expansion.",
                              expect_command=r"grep\s+.*Expansion.*cycles\.md"),
                    challenge("cy-peak",    "Find Peak.",
                              expect_command=r"grep\s+.*\bPeak:.*cycles\.md"),
                    challenge("cy-contract","Find Contraction.",
                              expect_command=r"grep\s+.*Contraction.*cycles\.md"),
                    challenge("cy-trough",  "Find Trough.",
                              expect_command=r"grep\s+.*Trough.*cycles\.md"),
                ],
            ),
            lab(
                "policy",
                "🏛 Lab 3 · Policy",
                "## Goal\nGrep monetary + fiscal.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("po-cat",      "Print `policy.md`.", expect_command=r"^cat\s+.*policy\.md"),
                    challenge("po-monetary","Find Monetary.",
                              expect_command=r"grep\s+.*Monetary.*policy\.md"),
                    challenge("po-fiscal", "Find Fiscal.",
                              expect_command=r"grep\s+.*Fiscal.*policy\.md"),
                    challenge("po-tighten","Find the tightening rule.",
                              expect_command=r"grep\s+.*tighten.*policy\.md"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "fin-personal-finance":     gen_fin_personal_finance,
    "fin-stock-market-basics":  gen_fin_stock_market_basics,
    "fin-fundamental-analysis": gen_fin_fundamental_analysis,
    "fin-technical-analysis":   gen_fin_technical_analysis,
    "fin-options-basics":       gen_fin_options_basics,
    "fin-mutual-funds":         gen_fin_mutual_funds,
    "fin-macroeconomics":       gen_fin_macroeconomics,
}

