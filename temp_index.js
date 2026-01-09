import { Transaction as P } from "@mysten/sui/transactions";
import { bcs as i, toHex as z, fromHex as W } from "@mysten/bcs";
import { SuiClient as J, getFullnodeUrl as K } from "@mysten/sui/client";
import Y from "lodash.camelcase";
import { normalizeStructTag as Q } from "@mysten/sui/utils";
import { SuiPriceServiceConnection as U, SuiPythClient as X } from "@pythnetwork/pyth-sui-js";
import A from "bignumber.js";
import { bcs as w } from "@mysten/sui/bcs";
const N = i.bytes(32).transform({
  // To change the input type, you need to provide a type definition for the input
  input: (e) => W(e),
  output: (e) => z(e)
}), we = i.struct("IncentiveAPYInfo", {
  /** Asset identifier */
  asset_id: i.u8(),
  /** Annual Percentage Yield as a 256-bit integer */
  apy: i.u256(),
  /** List of supported coin types for this incentive */
  coin_types: i.vector(i.string())
}), Z = i.struct("IncentivePoolInfo", {
  /** Unique pool identifier */
  pool_id: N,
  /** Address holding the incentive funds */
  funds: N,
  /** Current phase of the incentive program */
  phase: i.u64(),
  /** Timestamp when the incentive started */
  start_at: i.u64(),
  /** Timestamp when the incentive ends */
  end_at: i.u64(),
  /** Timestamp when the incentive was closed */
  closed_at: i.u64(),
  /** Total supply of incentive tokens */
  total_supply: i.u64(),
  /** Asset identifier for the incentive */
  asset_id: i.u8(),
  /** Option type for the incentive */
  option: i.u8(),
  /** Factor used in incentive calculations */
  factor: i.u256(),
  /** Amount of incentives already distributed */
  distributed: i.u64(),
  /** Amount of incentives currently available */
  available: i.u256(),
  /** Total amount of incentives */
  total: i.u256()
}), ve = i.struct("IncentivePoolInfoByPhase", {
  /** Phase number */
  phase: i.u64(),
  /** List of incentive pools in this phase */
  pools: i.vector(Z)
}), Ce = i.struct("OracleInfo", {
  /** Oracle identifier */
  oracle_id: i.u8(),
  /** Current price as a 256-bit integer */
  price: i.u256(),
  /** Number of decimal places for the price */
  decimals: i.u8(),
  /** Whether the oracle data is valid */
  valid: i.bool()
}), je = i.struct("FlashLoanAssetConfig", {
  /** Unique identifier for the flash loan asset */
  id: i.string(),
  /** Asset identifier */
  asset_id: i.u8(),
  /** Coin type for the asset */
  coin_type: i.string(),
  /** Pool identifier for the flash loan */
  pool_id: i.string(),
  /** Rate paid to suppliers for flash loans */
  rate_to_supplier: i.u64(),
  /** Rate paid to treasury for flash loans */
  rate_to_treasury: i.u64(),
  /** Maximum flash loan amount */
  max: i.u64(),
  /** Minimum flash loan amount */
  min: i.u64()
}), _e = i.struct("ReserveDataInfo", {
  /** Reserve identifier */
  id: i.u8(),
  /** Oracle identifier for price feeds */
  oracle_id: i.u8(),
  /** Coin type for the reserve */
  coin_type: i.string(),
  /** Maximum supply capacity */
  supply_cap: i.u256(),
  /** Maximum borrow capacity */
  borrow_cap: i.u256(),
  /** Current supply interest rate */
  supply_rate: i.u256(),
  /** Current borrow interest rate */
  borrow_rate: i.u256(),
  /** Current supply index for interest calculation */
  supply_index: i.u256(),
  /** Current borrow index for interest calculation */
  borrow_index: i.u256(),
  /** Total amount supplied to the reserve */
  total_supply: i.u256(),
  /** Total amount borrowed from the reserve */
  total_borrow: i.u256(),
  /** Timestamp of last update */
  last_update_at: i.u64(),
  /** Loan-to-Value ratio for collateral */
  ltv: i.u256(),
  /** Treasury factor for fee calculations */
  treasury_factor: i.u256(),
  /** Current treasury balance */
  treasury_balance: i.u256(),
  /** Base interest rate */
  base_rate: i.u256(),
  /** Interest rate multiplier */
  multiplier: i.u256(),
  /** Jump rate multiplier for high utilization */
  jump_rate_multiplier: i.u256(),
  /** Reserve factor for protocol fees */
  reserve_factor: i.u256(),
  /** Optimal utilization rate */
  optimal_utilization: i.u256(),
  /** Liquidation ratio threshold */
  liquidation_ratio: i.u256(),
  /** Liquidation bonus for liquidators */
  liquidation_bonus: i.u256(),
  /** Liquidation threshold */
  liquidation_threshold: i.u256()
}), x = i.struct("UserStateInfo", {
  /** Asset identifier */
  asset_id: i.u8(),
  /** User's current borrow balance */
  borrow_balance: i.u256(),
  /** User's current supply balance */
  supply_balance: i.u256()
}), ee = "1.3.6", j = {
  version: ee
}, te = j.version, re = () => {
  if (typeof process != "undefined" && process.versions && process.versions.node)
    try {
      const e = require("os"), r = process.version, c = e.type(), t = e.arch();
      return `Node.js ${r.startsWith("v") ? r.substring(1) : r}; ${c}/${t}`;
    } catch {
      return `Node.js ${process.version}; OS/Unknown (Error)`;
    }
  return "Node/Unknown";
}, ae = () => {
  let e = "";
  return typeof process != "undefined" && process.versions && process.versions.node && (e = `lending/${te} (${re()})`), e;
}, E = ae(), $ = new J({
  url: K("mainnet")
});
function L(e) {
  const r = [];
  return e.forEach((c, t) => {
    const a = t === e.length - 1;
    if (typeof c == "object" && a) {
      const { client: n, disableCache: o, cacheTime: s, ...u } = c;
      r.push(u);
    } else
      r.push(c);
  }), JSON.stringify(r);
}
function _(e) {
  const r = {};
  return (...c) => {
    const t = L(c);
    return r[t] || (r[t] = e(...c).finally(() => {
      r[t] = null;
    })), r[t];
  };
}
function k(e) {
  let r = {};
  return (...c) => {
    const t = c[c.length - 1], a = L(c), n = r[a];
    return !(t != null && t.disableCache) && typeof (n == null ? void 0 : n.data) != "undefined" && (typeof (t == null ? void 0 : t.cacheTime) == "undefined" || t.cacheTime > Date.now() - n.cacheAt) ? n.data : e(...c).then((o) => (r[a] = {
      data: o,
      cacheAt: Date.now()
    }, o));
  };
}
function S(e) {
  return Array.isArray(e) ? e.map((r) => S(r)) : e != null && typeof e == "object" ? Object.keys(e).reduce(
    (r, c) => ({
      ...r,
      [Y(c)]: S(e[c])
    }),
    {}
  ) : e;
}
function d(e, r) {
  return typeof e == "object" ? e : r(e);
}
function ce(e, r) {
  return typeof r == "string" ? e.object(r) : typeof r == "object" && r.$kind ? r : e.object(r.contract.pool);
}
function V(e, r, c) {
  if (e.results && e.results.length > 0) {
    if (e.results[0].returnValues && e.results[0].returnValues.length > 0)
      return e.results[0].returnValues.map((t, a) => (r[a] || r[0]).parse(Uint8Array.from(t[0])));
  } else if (e.error)
    return console.log(`Get an error, msg: ${e.error}`), [];
  return [];
}
function m(e) {
  return Q(e);
}
function M(e) {
  const r = (e || 0) / Math.pow(10, 27);
  return r > Math.pow(10, 5) ? 1 / 0 : r;
}
new U("https://hermes.pyth.network", {
  timeout: 2e4
});
const ne = 27, D = (e, r) => {
  if (!Number(e) || !Number(r)) return new A(0);
  const c = new A(1).shiftedBy(1 * ne), t = c.multipliedBy(new A(0.5));
  return new A(e).multipliedBy(new A(r)).plus(t).dividedBy(c).integerValue(A.ROUND_DOWN);
}, I = E ? {
  "User-Agent": E
} : {}, b = k(
  _(async (e) => {
    const r = `https://open-api.naviprotocol.io/api/navi/config?env=${(e == null ? void 0 : e.env) || "prod"}&sdk=${j.version}`;
    return (await fetch(r, { headers: I }).then((t) => t.json())).data;
  })
), g = 1e3 * 60 * 5;
var B = /* @__PURE__ */ ((e) => (e[e.Supply = 1] = "Supply", e[e.Withdraw = 2] = "Withdraw", e[e.Borrow = 3] = "Borrow", e[e.Repay = 4] = "Repay", e))(B || {});
const F = k(
  _(async (e) => {
    const r = `https://open-api.naviprotocol.io/api/navi/pools?env=${(e == null ? void 0 : e.env) || "prod"}&sdk=${j.version}`;
    return (await fetch(r, { headers: I }).then((t) => t.json())).data;
  })
);
async function v(e, r) {
  const c = await F({
    ...r,
    cacheTime: g
  });
  if (typeof e == "object")
    return e;
  const t = c.find((a) => typeof e == "string" ? m(a.suiCoinType) === m(e) : typeof e == "number" ? a.id === e : !1);
  if (!t)
    throw new Error("Pool not found");
  return t.isDeprecated && console.log(`The lending pool for coinType ${t.suiCoinType} is going to be deprecated.`), t;
}
const Te = k(
  _(async (e) => {
    const r = `https://open-api.naviprotocol.io/api/navi/stats?sdk=${j.version}`;
    return (await fetch(r, { headers: I }).then((t) => t.json())).data;
  })
), Ae = k(
  _(
    async (e) => {
      const r = `https://open-api.naviprotocol.io/api/navi/fee?sdk=${j.version}`;
      return await fetch(r, { headers: I }).then((t) => t.json());
    }
  )
);
async function oe(e, r, c, t) {
  const a = await b({
    ...t,
    cacheTime: g
  }), n = await v(r, t);
  if (n != null && n.deprecatedAt && Date.now() > n.deprecatedAt)
    throw new Error(`The lending pool for coinType ${n.suiCoinType} has been deprecated.`);
  const o = typeof c == "object" && c.$kind === "GasCoin";
  if (m(n.suiCoinType) === m("0x2::sui::SUI") && o) {
    if (!(t != null && t.amount))
      throw new Error("Amount is required for sui coin");
    c = e.splitCoins(c, [t.amount]);
  }
  let s;
  return typeof (t == null ? void 0 : t.amount) != "undefined" ? s = d(t.amount, e.pure.u64) : s = e.moveCall({
    target: "0x2::coin::value",
    arguments: [d(c, e.object)],
    typeArguments: [n.suiCoinType]
  }), t != null && t.accountCap ? e.moveCall({
    target: `${a.package}::incentive_v3::deposit_with_account_cap`,
    arguments: [
      e.object("0x06"),
      e.object(a.storage),
      e.object(n.contract.pool),
      e.pure.u8(n.id),
      d(c, e.object),
      e.object(a.incentiveV2),
      e.object(a.incentiveV3),
      d(t.accountCap, e.object)
    ],
    typeArguments: [n.suiCoinType]
  }) : e.moveCall({
    target: `${a.package}::incentive_v3::entry_deposit`,
    arguments: [
      e.object("0x06"),
      e.object(a.storage),
      e.object(n.contract.pool),
      e.pure.u8(n.id),
      d(c, e.object),
      s,
      e.object(a.incentiveV2),
      e.object(a.incentiveV3)
    ],
    typeArguments: [n.suiCoinType]
  }), a.version === 2 && n.id === 0 && e.moveCall({
    target: `${a.package}::pool::refresh_stake`,
    arguments: [e.object(n.contract.pool), e.object("0x05")]
  }), e;
}
async function $e(e, r, c, t) {
  const a = await b({
    ...t,
    cacheTime: g
  }), n = await v(r, t), o = d(c, e.pure.u64);
  let s;
  if (a.version === 1)
    if (t != null && t.accountCap) {
      const [l] = e.moveCall({
        target: `${a.package}::incentive_v3::withdraw_with_account_cap`,
        arguments: [
          e.object("0x06"),
          e.object(a.priceOracle),
          e.object(a.storage),
          e.object(n.contract.pool),
          e.pure.u8(n.id),
          o,
          e.object(a.incentiveV2),
          e.object(a.incentiveV3),
          d(t.accountCap, e.object)
        ],
        typeArguments: [n.suiCoinType]
      });
      s = l;
    } else {
      const [l] = e.moveCall({
        target: `${a.package}::incentive_v3::withdraw`,
        arguments: [
          e.object("0x06"),
          e.object(a.priceOracle),
          e.object(a.storage),
          e.object(n.contract.pool),
          e.pure.u8(n.id),
          o,
          e.object(a.incentiveV2),
          e.object(a.incentiveV3)
        ],
        typeArguments: [n.suiCoinType]
      });
      s = l;
    }
  else if (t != null && t.accountCap) {
    const [l] = e.moveCall({
      target: `${a.package}::incentive_v3::withdraw_with_account_cap_v2`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        o,
        e.object(a.incentiveV2),
        e.object(a.incentiveV3),
        d(t.accountCap, e.object),
        e.object("0x05")
      ],
      typeArguments: [n.suiCoinType]
    });
    s = l;
  } else {
    const [l] = e.moveCall({
      target: `${a.package}::incentive_v3::withdraw_v2`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        o,
        e.object(a.incentiveV2),
        e.object(a.incentiveV3),
        e.object("0x05")
      ],
      typeArguments: [n.suiCoinType]
    });
    s = l;
  }
  return e.moveCall({
    target: "0x2::coin::from_balance",
    arguments: [s],
    typeArguments: [n.suiCoinType]
  });
}
async function Ie(e, r, c, t) {
  const a = await b({
    ...t,
    cacheTime: g
  }), n = await v(r, t);
  if (n != null && n.deprecatedAt && Date.now() > n.deprecatedAt)
    throw new Error(`The lending pool for coinType ${n.suiCoinType} has been deprecated.`);
  const o = d(c, e.pure.u64);
  let s;
  if (a.version === 1)
    if (t != null && t.accountCap) {
      const [l] = e.moveCall({
        target: `${a.package}::incentive_v3::borrow_with_account_cap`,
        arguments: [
          e.object("0x06"),
          e.object(a.priceOracle),
          e.object(a.storage),
          e.object(n.contract.pool),
          e.pure.u8(n.id),
          o,
          e.object(a.incentiveV2),
          e.object(a.incentiveV3),
          d(t.accountCap, e.object)
        ],
        typeArguments: [n.suiCoinType]
      });
      s = l;
    } else {
      const [l] = e.moveCall({
        target: `${a.package}::incentive_v3::borrow`,
        arguments: [
          e.object("0x06"),
          e.object(a.priceOracle),
          e.object(a.storage),
          e.object(n.contract.pool),
          e.pure.u8(n.id),
          o,
          e.object(a.incentiveV2),
          e.object(a.incentiveV3)
        ],
        typeArguments: [n.suiCoinType]
      });
      s = l;
    }
  else if (t != null && t.accountCap) {
    const [l] = e.moveCall({
      target: `${a.package}::incentive_v3::borrow_with_account_cap_v2`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        o,
        e.object(a.incentiveV2),
        e.object(a.incentiveV3),
        d(t.accountCap, e.object),
        e.object("0x05")
      ],
      typeArguments: [n.suiCoinType]
    });
    s = l;
  } else {
    const [l] = e.moveCall({
      target: `${a.package}::incentive_v3::borrow_v2`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        o,
        e.object(a.incentiveV2),
        e.object(a.incentiveV3),
        e.object("0x05")
      ],
      typeArguments: [n.suiCoinType]
    });
    s = l;
  }
  return e.moveCall({
    target: "0x2::coin::from_balance",
    arguments: [e.object(s)],
    typeArguments: [n.suiCoinType]
  });
}
async function ke(e, r, c, t) {
  const a = await b({
    ...t,
    cacheTime: g
  }), n = await v(r, t), o = typeof c == "object" && c.$kind === "GasCoin";
  if (m(n.suiCoinType) === m("0x2::sui::SUI") && o) {
    if (!(t != null && t.amount))
      throw new Error("Amount is required for sui coin");
    c = e.splitCoins(c, [t.amount]);
  }
  let s;
  if (typeof (t == null ? void 0 : t.amount) != "undefined" ? s = d(t.amount, e.pure.u64) : s = e.moveCall({
    target: "0x2::coin::value",
    arguments: [d(c, e.object)],
    typeArguments: [n.suiCoinType]
  }), t != null && t.accountCap) {
    const [u] = e.moveCall({
      target: `${a.package}::incentive_v3::repay_with_account_cap`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        d(c, e.object),
        e.object(a.incentiveV2),
        e.object(a.incentiveV3),
        d(t.accountCap, e.object)
      ],
      typeArguments: [n.suiCoinType]
    });
    return e.moveCall({
      target: "0x2::coin::from_balance",
      arguments: [u],
      typeArguments: [n.suiCoinType]
    });
  } else
    return e.moveCall({
      target: `${a.package}::incentive_v3::entry_repay`,
      arguments: [
        e.object("0x06"),
        e.object(a.priceOracle),
        e.object(a.storage),
        e.object(n.contract.pool),
        e.pure.u8(n.id),
        d(c, e.object),
        s,
        e.object(a.incentiveV2),
        e.object(a.incentiveV3)
      ],
      typeArguments: [n.suiCoinType]
    }), e;
}
const Be = k(
  _(
    async (e) => {
      var a;
      const r = await b({
        ...e
      });
      if (e != null && e.address && typeof (e == null ? void 0 : e.asset) != "undefined")
        try {
          const n = await v(e.asset, e), o = (a = e == null ? void 0 : e.client) != null ? a : $, s = new P();
          s.moveCall({
            target: `${r.package}::incentive_v3::get_borrow_fee_v2`,
            arguments: [
              s.object(r.incentiveV3),
              s.pure.address(e.address),
              s.pure.u8(n.id),
              s.pure.u64(1e4)
            ],
            typeArguments: []
          });
          const u = await o.devInspectTransactionBlock({
            transactionBlock: s,
            sender: e.address
          }), l = V(u, [w.u64()]);
          return (Number(l[0]) || 0) / 100;
        } catch (n) {
          console.error(n);
        }
      const t = (await $.getObject({
        id: r.incentiveV3,
        options: { showType: !0, showOwner: !0, showContent: !0 }
      })).data.content.fields.borrow_fee_rate;
      return Number(t) / 100;
    }
  )
);
function Pe(e, r, c) {
  const t = typeof (c == null ? void 0 : c.balance) == "number", a = t ? c.balance : 0;
  let n = 0;
  const o = [];
  let s = "";
  if (r.sort((l, p) => Number(p.balance) - Number(l.balance)).forEach((l) => {
    if (!(t && n >= a) && Number(l.balance) !== 0) {
      if (s || (s = l.coinType), s !== l.coinType)
        throw new Error("All coins must be of the same type");
      n += Number(l.balance), o.push(l.coinObjectId);
    }
  }), o.length === 0)
    throw new Error("No coins to merge");
  if (t && n < a)
    throw new Error(
      `Balance is less than the specified balance: ${n} < ${a}`
    );
  if (m(s) === m("0x2::sui::SUI") && (c != null && c.useGasCoin))
    return t ? e.splitCoins(e.gas, [e.pure.u64(a)]) : e.gas;
  const u = o.length === 1 ? e.object(o[0]) : e.mergeCoins(o[0], o.slice(1));
  return t ? e.splitCoins(u, [e.pure.u64(a)]) : u;
}
async function O(e, r, c, t, a, n, o) {
  const s = await b({
    ...o,
    cacheTime: g
  }), u = await v(c, o);
  return e.moveCall({
    target: `${s.uiGetter}::calculator_unchecked::dynamic_health_factor`,
    arguments: [
      e.object("0x06"),
      e.object(s.storage),
      e.object(s.oracle.priceOracle),
      ce(e, u),
      d(r, e.pure.address),
      d(u.id, e.pure.u8),
      d(t, e.pure.u64),
      d(a, e.pure.u64),
      d(n, e.pure.bool)
    ],
    typeArguments: [u.suiCoinType]
  });
}
async function se(e, r, c) {
  return O(e, r, 0, 0, 0, !1, c);
}
const Ve = k(
  async (e, r) => {
    var l;
    const c = await b({
      ...r,
      cacheTime: g
    }), t = new P(), a = (l = r == null ? void 0 : r.client) != null ? l : $, n = await F(r);
    t.moveCall({
      target: `${c.uiGetter}::getter_unchecked::get_user_state`,
      arguments: [t.object(c.storage), t.pure.address(e)]
    });
    const o = await a.devInspectTransactionBlock({
      transactionBlock: t,
      sender: e
    }), s = V(o, [w.vector(x)]);
    return S(
      s[0].filter((p) => p.supply_balance !== "0" || p.borrow_balance !== "0")
    ).map((p) => {
      const h = n.find((C) => C.id === p.assetId), f = D(
        p.supplyBalance,
        h.currentSupplyIndex
      ).toString(), y = D(
        p.borrowBalance,
        h.currentBorrowIndex
      ).toString();
      return {
        ...p,
        supplyBalance: f,
        borrowBalance: y,
        pool: h
      };
    }).filter((p) => !!p.pool);
  }
);
async function Se(e, r) {
  var o;
  const c = (o = r == null ? void 0 : r.client) != null ? o : $, t = new P();
  await se(t, e, r);
  const a = await c.devInspectTransactionBlock({
    transactionBlock: t,
    sender: e
  }), n = V(a, [w.u256()]);
  return M(Number(n[0]) || 0);
}
async function Fe(e, r, c, t) {
  var f;
  const a = (f = t == null ? void 0 : t.client) != null ? f : $, n = new P();
  let o = 0, s = 0;
  const u = await v(r, t);
  if (c.forEach((y) => {
    y.type === B.Supply ? o += y.amount : y.type === B.Withdraw ? o -= y.amount : y.type === B.Borrow ? s += y.amount : y.type === B.Repay && (s -= y.amount);
  }), o * s < 0)
    throw new Error("Invalid operations");
  const l = o > 0 || s > 0;
  await O(
    n,
    e,
    u,
    Math.abs(o),
    Math.abs(s),
    l,
    t
  );
  const p = await a.devInspectTransactionBlock({
    transactionBlock: n,
    sender: e
  }), h = V(p, [w.u256()]);
  return M(Number(h[0]) || 0);
}
const Re = _(
  async (e, r) => {
    const c = new URLSearchParams();
    r != null && r.cursor && c.set("cursor", r.cursor), c.set("userAddress", e);
    const t = `https://open-api.naviprotocol.io/api/navi/user/transactions?${c.toString()}&sdk=${j.version}`;
    return (await fetch(t, { headers: I }).then((n) => n.json())).data;
  }
);
async function Ne(e, r) {
  var n;
  let c = null;
  const t = [], a = (n = r == null ? void 0 : r.client) != null ? n : $;
  do {
    let o;
    if (r != null && r.coinType ? o = await a.getCoins({
      owner: e,
      coinType: r == null ? void 0 : r.coinType,
      cursor: c,
      limit: 100
    }) : o = await a.getAllCoins({
      owner: e,
      cursor: c,
      limit: 100
    }), !o.data || !o.data.length)
      break;
    t.push(...o.data), c = o.nextCursor;
  } while (c);
  return t;
}
const q = new U("https://hermes.pyth.network", {
  timeout: 1e4
});
async function ie(e) {
  try {
    const r = [], c = await q.getLatestPriceFeeds(e);
    if (!c) return r;
    const t = Math.floor((/* @__PURE__ */ new Date()).valueOf() / 1e3);
    for (const a of c) {
      const n = a.getPriceUnchecked();
      if (n.publishTime > t) {
        console.warn(
          `pyth price feed is invalid, id: ${a.id}, publish time: ${n.publishTime}, current timestamp: ${t}`
        );
        continue;
      }
      t - a.getPriceUnchecked().publishTime > 30 && (console.info(
        `stale price feed, id: ${a.id}, publish time: ${n.publishTime}, current timestamp: ${t}`
      ), r.push(a.id));
    }
    return r;
  } catch (r) {
    throw new Error(`failed to get pyth stale price feed id, msg: ${r.message}`);
  }
}
async function ue(e, r, c) {
  var n;
  const t = (n = c == null ? void 0 : c.client) != null ? n : $, a = await b({
    ...c,
    cacheTime: g
  });
  try {
    const o = await q.getPriceFeedsUpdateData(r);
    return await new X(
      t,
      a.oracle.pythStateId,
      a.oracle.wormholeStateId
    ).updatePriceFeeds(e, o, r);
  } catch (o) {
    throw new Error(`failed to update pyth price feeds, msg: ${o.message}`);
  }
}
async function Ee(e, r, c) {
  const t = await b({
    ...c,
    cacheTime: g
  });
  if (c != null && c.updatePythPriceFeeds) {
    const a = r.filter((n) => !!n.pythPriceFeedId).map((n) => n.pythPriceFeedId);
    try {
      const n = await ie(a);
      n.length > 0 && await ue(e, n, c);
    } catch {
    }
  }
  for (const a of r)
    e.moveCall({
      target: `${t.oracle.packageId}::oracle_pro::update_single_price`,
      arguments: [
        e.object("0x6"),
        // Clock object
        e.object(t.oracle.oracleConfig),
        // Oracle configuration
        e.object(t.oracle.priceOracle),
        // Price oracle contract
        e.object(t.oracle.supraOracleHolder),
        // Supra oracle holder
        e.object(a.pythPriceInfoObject),
        // Pyth price info object
        e.pure.address(a.feedId)
        // Price feed ID
      ]
    });
  return e;
}
async function le(e) {
  return (await b({
    ...e,
    cacheTime: g
  })).oracle.feeds;
}
function De(e, r) {
  return e.filter((c) => !!(r != null && r.lendingState && r.lendingState.find((a) => a.assetId === c.assetId) || r != null && r.pools && r.pools.find((a) => a.id === c.assetId)));
}
const R = k(
  _(async (e) => {
    const r = `https://open-api.naviprotocol.io/api/navi/flashloan?env=${(e == null ? void 0 : e.env) || "prod"}&sdk=${j.version}`, c = await fetch(r, { headers: I }).then((t) => t.json());
    return Object.keys(c.data).map((t) => ({
      ...c.data[t],
      coinType: t
    }));
  })
);
async function Ue(e, r) {
  return (await R(r)).find((t) => typeof e == "string" ? m(t.coinType) === m(e) : typeof e == "number" ? t.assetId === e : t.assetId === e.id) || null;
}
async function Le(e, r, c, t) {
  const a = await b({
    ...t,
    cacheTime: g
  }), n = await v(r, t);
  if (!(await R({
    ...t,
    cacheTime: g
  })).some(
    (u) => m(u.coinType) === m(n.suiCoinType)
  ))
    throw new Error("Pool does not support flashloan");
  if (a.version === 1) {
    const [u, l] = e.moveCall({
      target: `${a.package}::lending::flash_loan_with_ctx`,
      arguments: [
        e.object(a.flashloanConfig),
        e.object(n.contract.pool),
        d(c, e.pure.u64)
      ],
      typeArguments: [n.suiCoinType]
    });
    return [u, l];
  } else {
    const [u, l] = e.moveCall({
      target: `${a.package}::lending::flash_loan_with_ctx_v2`,
      arguments: [
        e.object(a.flashloanConfig),
        e.object(n.contract.pool),
        d(c, e.pure.u64),
        e.object("0x05")
      ],
      typeArguments: [n.suiCoinType]
    });
    return [u, l];
  }
}
async function Me(e, r, c, t, a) {
  const n = await b({
    ...a,
    cacheTime: g
  }), o = await v(r, a);
  if (!(await R({
    ...a,
    cacheTime: g
  })).some(
    (p) => m(p.coinType) === m(o.suiCoinType)
  ))
    throw new Error("Pool does not support flashloan");
  const [l] = e.moveCall({
    target: `${n.package}::lending::flash_repay_with_ctx`,
    arguments: [
      e.object("0x06"),
      e.object(n.storage),
      e.object(o.contract.pool),
      d(c, e.object),
      d(t, e.object)
    ],
    typeArguments: [o.suiCoinType]
  });
  return [l];
}
async function Oe(e, r, c, t, a, n) {
  const o = {
    ...n,
    cacheTime: g
  }, s = await b(o), u = await v(r, o), l = await v(t, o);
  if (s.version === 1) {
    const [p, h] = e.moveCall({
      target: `${s.package}::incentive_v3::liquidation`,
      arguments: [
        e.object("0x06"),
        // Clock object
        e.object(s.priceOracle),
        // Price oracle for asset pricing
        e.object(s.storage),
        // Protocol storage
        e.pure.u8(u.id),
        // Pay asset ID
        e.object(u.contract.pool),
        // Pay asset pool contract
        d(c, e.object),
        // Debt repayment amount
        e.pure.u8(l.id),
        // Collateral asset ID
        e.object(l.contract.pool),
        // Collateral asset pool contract
        d(a, e.pure.address),
        // Borrower address
        e.object(s.incentiveV2),
        // Incentive V2 contract
        e.object(s.incentiveV3)
        // Incentive V3 contract
      ],
      typeArguments: [u.suiCoinType, l.suiCoinType]
    });
    return [p, h];
  } else {
    const [p, h] = e.moveCall({
      target: `${s.package}::incentive_v3::liquidation_v2`,
      arguments: [
        e.object("0x06"),
        // Clock object
        e.object(s.priceOracle),
        // Price oracle for asset pricing
        e.object(s.storage),
        // Protocol storage
        e.pure.u8(u.id),
        // Pay asset ID
        e.object(u.contract.pool),
        // Pay asset pool contract
        d(c, e.object),
        // Debt repayment amount
        e.pure.u8(l.id),
        // Collateral asset ID
        e.object(l.contract.pool),
        // Collateral asset pool contract
        d(a, e.pure.address),
        // Borrower address
        e.object(s.incentiveV2),
        // Incentive V2 contract
        e.object(s.incentiveV3),
        // Incentive V3 contract
        e.object("0x05")
        // SuiSystemState object
      ],
      typeArguments: [u.suiCoinType, l.suiCoinType]
    });
    return [p, h];
  }
}
async function qe(e, r) {
  var p;
  const c = await le(r), t = await F({
    ...r,
    cacheTime: g
  }), a = (p = r == null ? void 0 : r.client) != null ? p : $, n = await b({
    ...r,
    cacheTime: g
  }), o = new P();
  o.moveCall({
    target: `${n.uiGetter}::incentive_v3_getter::get_user_atomic_claimable_rewards`,
    arguments: [
      o.object("0x06"),
      // Clock object
      o.object(n.storage),
      // Protocol storage
      o.object(n.incentiveV3),
      // Incentive V3 contract
      o.pure.address(e)
      // User address
    ]
  });
  const s = await a.devInspectTransactionBlock({
    transactionBlock: o,
    sender: e
  }), u = V(
    s,
    [
      w.vector(w.string()),
      // Asset coin types
      w.vector(w.string()),
      // Reward coin types
      w.vector(w.u8()),
      // Reward options
      w.vector(w.Address),
      // Rule IDs
      w.vector(w.u256())
      // Claimable amounts
    ]
  ), l = [];
  if (u.length === 5 && Array.isArray(u[0])) {
    const h = u[0].length;
    for (let f = 0; f < h; f++) {
      const y = c.find(
        (T) => m(T.coinType) === m(u[1][f])
      ), C = t.find(
        (T) => m(T.coinType) === m(u[0][f])
      );
      !y || !C || l.push({
        assetId: C.id,
        assetCoinType: m(u[0][f]),
        rewardCoinType: m(u[1][f]),
        option: Number(u[2][f]),
        userClaimableReward: Number(u[4][f]) / Math.pow(10, y.priceDecimal),
        ruleIds: Array.isArray(u[3][f]) ? u[3][f] : [u[3][f]]
      });
    }
  }
  return l;
}
function He(e) {
  const r = /* @__PURE__ */ new Map();
  e.forEach((t) => {
    const a = t.assetId, n = t.option, o = `${a}-${n}-${t.rewardCoinType}`;
    r.has(o) ? r.get(o).total += t.userClaimableReward : r.set(o, {
      assetId: a,
      rewardType: n,
      coinType: t.rewardCoinType,
      total: Number(t.userClaimableReward)
    });
  });
  const c = /* @__PURE__ */ new Map();
  for (const { assetId: t, rewardType: a, coinType: n, total: o } of r.values()) {
    const s = `${t}-${a}`;
    c.has(s) || c.set(s, { assetId: t, rewardType: a, rewards: /* @__PURE__ */ new Map() });
    const u = c.get(s);
    u.rewards.set(n, (u.rewards.get(n) || 0) + o);
  }
  return Array.from(c.values()).map((t) => ({
    assetId: t.assetId,
    rewardType: t.rewardType,
    rewards: Array.from(t.rewards.entries()).map(([a, n]) => ({
      coinType: a,
      available: n.toFixed(6)
    }))
  }));
}
const Ge = _(
  async (e) => {
    const r = `https://open-api.naviprotocol.io/api/navi/user/total_claimed_reward?userAddress=${e}&sdk=${j.version}`;
    return (await fetch(r, { headers: I }).then((t) => t.json())).data;
  }
), ze = _(
  async (e, r) => {
    const c = `https://open-api.naviprotocol.io/api/navi/user/rewards?userAddress=${e}&page=${(r == null ? void 0 : r.page) || 1}&pageSize=${(r == null ? void 0 : r.size) || 400}&sdk=${j.version}`, t = await fetch(c, { headers: I }).then((a) => a.json());
    return S({
      data: t.data.rewards
    });
  }
);
async function We(e, r, c) {
  var s;
  const t = await b({
    ...c,
    cacheTime: g
  }), a = await F({
    ...c,
    cacheTime: g
  }), n = /* @__PURE__ */ new Map();
  for (const u of r) {
    const { rewardCoinType: l, ruleIds: p } = u;
    for (const h of p) {
      n.has(l) || n.set(l, { assetIds: [], ruleIds: [], amount: 0 });
      const f = n.get(l);
      f.assetIds.push(u.assetCoinType.replace("0x", "")), f.ruleIds.push(h), f.amount += u.userClaimableReward;
    }
  }
  const o = [];
  for (const [u, { assetIds: l, ruleIds: p, amount: h }] of n) {
    const f = a.find(
      (C) => m(C.suiCoinType) === m(u)
    );
    if (!f || !f.contract.rewardFundId)
      throw new Error(`No matching rewardFund found for reward coin: ${u}`);
    const y = f.contract.rewardFundId;
    if (c != null && c.accountCap && !c.customCoinReceive)
      throw new Error("customCoinReceive is required when accountCap is provided");
    if (c != null && c.customCoinReceive) {
      let C;
      c.accountCap ? C = e.moveCall({
        target: `${t.package}::incentive_v3::claim_reward_with_account_cap`,
        arguments: [
          e.object("0x06"),
          // Clock object
          e.object(t.incentiveV3),
          // Incentive V3 contract
          e.object(t.storage),
          // Protocol storage
          e.object(y),
          // Reward fund
          e.pure.vector("string", l),
          // Asset IDs
          e.pure.vector("address", p),
          // Rule IDs
          d(c.accountCap, e.object)
          // Account capability
        ],
        typeArguments: [u]
      }) : C = e.moveCall({
        target: `${t.package}::incentive_v3::claim_reward`,
        arguments: [
          e.object("0x06"),
          // Clock object
          e.object(t.incentiveV3),
          // Incentive V3 contract
          e.object(t.storage),
          // Protocol storage
          e.object(y),
          // Reward fund
          e.pure.vector("string", l),
          // Asset IDs
          e.pure.vector("address", p)
          // Rule IDs
        ],
        typeArguments: [u]
      });
      const [T] = e.moveCall({
        target: "0x2::coin::from_balance",
        arguments: [C],
        typeArguments: [u]
      });
      if ((c == null ? void 0 : c.customCoinReceive.type) === "transfer") {
        if (!c.customCoinReceive.transfer)
          throw new Error("customCoinReceive.transfer is required");
        e.transferObjects(
          [T],
          d(c.customCoinReceive.transfer, e.pure.address)
        );
      }
      if ((c == null ? void 0 : c.customCoinReceive.type) === "depositNAVI") {
        const H = A(f.totalSupplyAmount).shiftedBy(-9), G = A(f.supplyCapCeiling).shiftedBy(-27);
        H.plus(h).isGreaterThan(G) && ((s = c == null ? void 0 : c.customCoinReceive.depositNAVI) != null && s.fallbackReceiveAddress) ? e.transferObjects(
          [T],
          e.pure.address(c.customCoinReceive.depositNAVI.fallbackReceiveAddress)
        ) : await oe(e, f, T, c);
      } else
        o.push({
          coin: T,
          identifier: f
        });
    } else
      e.moveCall({
        target: `${t.package}::incentive_v3::claim_reward_entry`,
        arguments: [
          e.object("0x06"),
          // Clock object
          e.object(t.incentiveV3),
          // Incentive V3 contract
          e.object(t.storage),
          // Protocol storage
          e.object(y),
          // Reward fund
          e.pure.vector("string", l),
          // Asset IDs
          e.pure.vector("address", p)
          // Rule IDs
        ],
        typeArguments: [u]
      });
  }
  return o;
}
async function Je(e, r) {
  const c = await b({
    ...r
  });
  return e.moveCall({
    target: `${c.package}::lending::create_account`,
    arguments: []
  });
}
export {
  N as Address,
  g as DEFAULT_CACHE_TIME,
  je as FlashLoanAssetConfig,
  we as IncentiveAPYInfo,
  Z as IncentivePoolInfo,
  ve as IncentivePoolInfoByPhase,
  Ce as OracleInfo,
  B as PoolOperator,
  _e as ReserveDataInfo,
  x as UserStateInfo,
  Ie as borrowCoinPTB,
  We as claimLendingRewardsPTB,
  Je as createAccountCapPTB,
  oe as depositCoinPTB,
  De as filterPriceFeeds,
  Le as flashloanPTB,
  R as getAllFlashLoanAssets,
  Be as getBorrowFee,
  Ne as getCoins,
  b as getConfig,
  Ae as getFees,
  Ue as getFlashLoanAsset,
  Se as getHealthFactor,
  se as getHealthFactorPTB,
  Ve as getLendingState,
  v as getPool,
  F as getPools,
  le as getPriceFeeds,
  ie as getPythStalePriceFeedId,
  Fe as getSimulatedHealthFactor,
  O as getSimulatedHealthFactorPTB,
  Te as getStats,
  Re as getTransactions,
  qe as getUserAvailableLendingRewards,
  ze as getUserClaimedRewardHistory,
  Ge as getUserTotalClaimedReward,
  Oe as liquidatePTB,
  Pe as mergeCoinsPTB,
  m as normalizeCoinType,
  d as parseTxValue,
  ke as repayCoinPTB,
  Me as repayFlashLoanPTB,
  He as summaryLendingRewards,
  Ee as updateOraclePricesPTB,
  ue as updatePythPriceFeeds,
  k as withCache,
  _ as withSingleton,
  $e as withdrawCoinPTB
};
//# sourceMappingURL=index.esm.js.map
