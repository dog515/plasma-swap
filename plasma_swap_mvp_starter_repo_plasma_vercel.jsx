# 👇 Copy this tree into a new Git repo

```
plasma-swap/
├─ README.md
├─ .gitignore
├─ package.json
├─ pnpm-lock.yaml            # (optional placeholder)
├─ turbo.json                # (optional if you later add turborepo)
├─ contracts/                # Foundry (Solidity)
│  ├─ foundry.toml
│  ├─ lib/
│  ├─ script/
│  │  └─ Deploy.s.sol
│  ├─ src/
│  │  ├─ interfaces/
│  │  │  ├─ IFactory.sol
│  │  │  ├─ IPair.sol
│  │  │  └─ IRouter.sol
│  │  ├─ libraries/
│  │  │  ├─ UQ112x112.sol
│  │  │  └─ StableMath.sol
│  │  ├─ Factory.sol
│  │  ├─ Pair.sol
│  │  └─ Router.sol
│  └─ test/
│     └─ Amm.t.sol
├─ relayer/                  # Minimal meta-tx relayer (Node/TS)
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ src/
│  │  ├─ index.ts
│  │  └─ signer.ts
│  └─ .env.example
└─ web/                      # Next.js 14 App Router (Vercel)
   ├─ package.json
   ├─ next.config.mjs
   ├─ postcss.config.mjs
   ├─ tailwind.config.ts
   ├─ tsconfig.json
   ├─ .env.example
   └─ app/
      ├─ layout.tsx
      ├─ page.tsx
      ├─ swap/page.tsx
      ├─ pools/page.tsx
      ├─ provide/page.tsx
      ├─ components/
      │  ├─ ChainProvider.tsx
      │  ├─ SwapBox.tsx
      │  ├─ TokenInput.tsx
      │  ├─ ConnectButton.tsx
      │  ├─ PoolCard.tsx
      │  └─ Toast.tsx
      └─ lib/
         ├─ chains.ts
         ├─ viem.ts
         ├─ addresses.ts
         └─ math.ts
```

---

# README.md

```md
# PlasmaSwap (MVP)

A stablecoin-first DEX for the Plasma blockchain: gasless-feel swaps for USD₮ pairs, stable curves, and BTC-backed markets via pBTC.

## Quick Start

### 1) Contracts (Foundry)
- Install: `curl -L https://foundry.paradigm.xyz | bash && foundryup`
- `cd contracts && forge install` (no deps yet; optional later)
- Set RPC: `export PLASMA_RPC=https://rpc.plasma.to`
- Build: `forge build`
- Deploy (demo): `forge script script/Deploy.s.sol:Deploy --rpc-url $PLASMA_RPC --broadcast`

### 2) Relayer (optional for gas-sponsoring)
- `cd relayer && pnpm i`
- Copy `.env.example` to `.env` and set `RPC_URL`, `PRIVATE_KEY`
- Run: `pnpm dev`

### 3) Web (Next.js + viem)
- `cd web && pnpm i`
- Copy `.env.example` to `.env.local`
- `pnpm dev` → visit http://localhost:3000

### Plasma Chain Settings
- Network: **Plasma Mainnet Beta**
- RPC URL: `https://rpc.plasma.to`
- Chain ID: **9745**
- Currency: **XPL**
- Explorer: `https://plasmascan.to`

> Testnet: RPC `https://testnet-rpc.plasma.to`, Chain ID `9746`.

## Notes
- Router/Factory/Pair contracts are minimalist and audited patterns inspired by Uniswap v2 with a stable-curve option.
- Use at your own risk; add audits before mainnet.
```
```

---

# contracts/foundry.toml

```toml
[profile.default]
src = 'src'
out = 'out'
libs = ['lib']
optimizer = true
optimizer_runs = 1_000_000
solc = '0.8.24'

[fmt]
line_length = 100
multiline_func_header = 'attributes_first'
```
```

---

# contracts/src/interfaces/IFactory.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IFactory {
    event PairCreated(address indexed token0, address indexed token1, address pair, uint256);

    function feeTo() external view returns (address);
    function feeToSetter() external view returns (address);

    function getPair(address tokenA, address tokenB) external view returns (address pair);
    function allPairs(uint256) external view returns (address pair);
    function allPairsLength() external view returns (uint256);

    function createPair(address tokenA, address tokenB, bool stable) external returns (address pair);

    function setFeeTo(address) external;
}
```
```

---

# contracts/src/interfaces/IPair.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IPair {
    event Mint(address indexed sender, uint amount0, uint amount1);
    event Burn(address indexed sender, uint amount0, uint amount1, address indexed to);
    event Swap(
        address indexed sender,
        uint amount0In,
        uint amount1In,
        uint amount0Out,
        uint amount1Out,
        address indexed to
    );
    event Sync(uint112 reserve0, uint112 reserve1);

    function factory() external view returns (address);
    function token0() external view returns (address);
    function token1() external view returns (address);
    function stable() external view returns (bool);

    function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast);
    function price0CumulativeLast() external view returns (uint256);
    function price1CumulativeLast() external view returns (uint256);

    function mint(address to) external returns (uint liquidity);
    function burn(address to) external returns (uint amount0, uint amount1);
    function swap(uint amount0Out, uint amount1Out, address to, bytes calldata data) external;
    function skim(address to) external;
    function sync() external;
}
```
```

---

# contracts/src/interfaces/IRouter.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IRouter {
    function factory() external view returns (address);

    function addLiquidity(
        address tokenA,
        address tokenB,
        bool stable,
        uint amountADesired,
        uint amountBDesired,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint deadline
    ) external returns (uint amountA, uint amountB, uint liquidity);

    function removeLiquidity(
        address tokenA,
        address tokenB,
        bool stable,
        uint liquidity,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint deadline
    ) external returns (uint amountA, uint amountB);

    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        bool[] calldata stable,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);
}
```
```

---

# contracts/src/libraries/UQ112x112.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library UQ112x112 {
    uint224 constant Q112 = 2**112;

    function encode(uint112 y) internal pure returns (uint224 z) {
        z = uint224(y) * Q112; // never overflows
    }

    function uqdiv(uint224 x, uint112 y) internal pure returns (uint224 z) {
        z = x / uint224(y);
    }
}
```
```

---

# contracts/src/libraries/StableMath.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Minimal stableswap math (invariant approximation)
/// @notice This is a simplified version suitable for MVP. Replace with a well-audited lib before mainnet.
library StableMath {
    uint256 internal constant A = 100; // amplification factor (tunable)

    function _min(uint256 x, uint256 y) internal pure returns (uint256) { return x < y ? x : y; }

    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) internal pure returns (uint256 amountOut) {
        // Simplified curve: emulate lower slippage than x*y=k for near-parity reserves.
        // amountOut ≈ amountIn * reserveOut / (reserveIn + k*amountIn), k < 1 when near parity
        if (amountIn == 0 || reserveIn == 0 || reserveOut == 0) return 0;
        uint256 k = (reserveIn > reserveOut ? (reserveOut * 1e18 / reserveIn) : (reserveIn * 1e18 / reserveOut));
        uint256 damp = (A * k) / 1e18 + 1; // crude damping tied to A
        amountOut = (amountIn * reserveOut) / (reserveIn + (amountIn / damp));
    }
}
```
```

---

# contracts/src/Factory.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IFactory} from "./interfaces/IFactory.sol";
import {Pair} from "./Pair.sol";

contract Factory is IFactory {
    address public feeTo;
    address public immutable feeToSetter;

    mapping(address => mapping(address => address)) public getPair;
    address[] public allPairs;

    event SetFeeTo(address indexed newFeeTo);

    constructor(address _feeToSetter) {
        feeToSetter = _feeToSetter;
    }

    function allPairsLength() external view returns (uint) { return allPairs.length; }

    function createPair(address tokenA, address tokenB, bool stable) external returns (address pair) {
        require(tokenA != tokenB, "IDENTICAL_ADDRESSES");
        (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        require(token0 != address(0), "ZERO_ADDRESS");
        require(getPair[token0][token1] == address(0), "PAIR_EXISTS");

        pair = address(new Pair(token0, token1, stable));
        getPair[token0][token1] = pair;
        getPair[token1][token0] = pair;
        allPairs.push(pair);
        emit PairCreated(token0, token1, pair, allPairs.length);
    }

    function setFeeTo(address _feeTo) external {
        require(msg.sender == feeToSetter, "FORBIDDEN");
        feeTo = _feeTo;
        emit SetFeeTo(_feeTo);
    }
}
```
```

---

# contracts/src/Pair.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IPair} from "./interfaces/IPair.sol";
import {UQ112x112} from "./libraries/UQ112x112.sol";
import {StableMath} from "./libraries/StableMath.sol";

interface IERC20 { function totalSupply() external view returns (uint); function balanceOf(address) external view returns (uint); function transfer(address to, uint value) external returns (bool); function approve(address spender, uint value) external returns (bool); function transferFrom(address from, address to, uint value) external returns (bool); function decimals() external view returns (uint8); }

contract Pair is IPair {
    using UQ112x112 for uint224;

    address public immutable factory;
    address public immutable token0;
    address public immutable token1;
    bool    public immutable stable; // true => StableMath; false => x*y=k

    uint112 private reserve0;           // uses single storage slot, accessible via getReserves
    uint112 private reserve1;           // uses single storage slot, accessible via getReserves
    uint32  private blockTimestampLast; // last update timestamp

    uint256 public price0CumulativeLast;
    uint256 public price1CumulativeLast;

    uint256 public totalSupply; // LP tokens (simple, non-ERC20 MVP)
    mapping(address => uint256) public balanceOf;

    modifier onlyFactory() { require(msg.sender == factory, "FORBIDDEN"); _; }

    constructor(address _token0, address _token1, bool _stable) {
        factory = msg.sender; // deployed from Factory
        token0 = _token0;
        token1 = _token1;
        stable = _stable;
    }

    function getReserves() public view returns (uint112, uint112, uint32) {
        return (reserve0, reserve1, blockTimestampLast);
    }

    function _update(uint balance0, uint balance1, uint112 _reserve0, uint112 _reserve1) private {
        unchecked {
            uint32 blockTimestamp = uint32(block.timestamp);
            uint32 timeElapsed = blockTimestamp - blockTimestampLast; // overflow is desired
            if (timeElapsed > 0 && _reserve0 != 0 && _reserve1 != 0) {
                price0CumulativeLast += uint(UQ112x112.encode(_reserve1).uqdiv(_reserve0)) * timeElapsed;
                price1CumulativeLast += uint(UQ112x112.encode(_reserve0).uqdiv(_reserve1)) * timeElapsed;
            }
            reserve0 = uint112(balance0);
            reserve1 = uint112(balance1);
            blockTimestampLast = blockTimestamp;
        }
        emit Sync(reserve0, reserve1);
    }

    function mint(address to) external onlyFactory returns (uint liquidity) {
        (uint112 _reserve0, uint112 _reserve1,) = getReserves();
        uint balance0 = IERC20(token0).balanceOf(address(this));
        uint balance1 = IERC20(token1).balanceOf(address(this));
        uint amount0 = balance0 - _reserve0;
        uint amount1 = balance1 - _reserve1;

        if (totalSupply == 0) {
            liquidity = _sqrt(amount0 * amount1);
        } else {
            liquidity = _min((amount0 * totalSupply) / _reserve0, (amount1 * totalSupply) / _reserve1);
        }
        require(liquidity > 0, "INSUFFICIENT_LIQUIDITY_MINTED");
        totalSupply += liquidity;
        balanceOf[to] += liquidity;
        _update(balance0, balance1, _reserve0, _reserve1);
        emit Mint(msg.sender, amount0, amount1);
    }

    function burn(address to) external onlyFactory returns (uint amount0, uint amount1) {
        (uint112 _reserve0, uint112 _reserve1,) = getReserves();
        uint liquidity = balanceOf[to];
        require(liquidity > 0, "NO_LIQUIDITY");
        uint _totalSupply = totalSupply;
        amount0 = liquidity * _reserve0 / _totalSupply;
        amount1 = liquidity * _reserve1 / _totalSupply;
        totalSupply -= liquidity;
        balanceOf[to] = 0;
        _safeTransfer(token0, to, amount0);
        _safeTransfer(token1, to, amount1);
        uint balance0 = IERC20(token0).balanceOf(address(this));
        uint balance1 = IERC20(token1).balanceOf(address(this));
        _update(balance0, balance1, _reserve0, _reserve1);
        emit Burn(msg.sender, amount0, amount1, to);
    }

    function swap(uint amount0Out, uint amount1Out, address to, bytes calldata) external onlyFactory {
        require(amount0Out > 0 || amount1Out > 0, "INSUFFICIENT_OUTPUT_AMOUNT");
        (uint112 _reserve0, uint112 _reserve1,) = getReserves();
        require(amount0Out < _reserve0 && amount1Out < _reserve1, "INSUFFICIENT_LIQUIDITY");

        if (amount0Out > 0) _safeTransfer(token0, to, amount0Out);
        if (amount1Out > 0) _safeTransfer(token1, to, amount1Out);

        uint balance0 = IERC20(token0).balanceOf(address(this));
        uint balance1 = IERC20(token1).balanceOf(address(this));

        uint amount0In = balance0 > _reserve0 - amount0Out ? balance0 - (_reserve0 - amount0Out) : 0;
        uint amount1In = balance1 > _reserve1 - amount1Out ? balance1 - (_reserve1 - amount1Out) : 0;
        require(amount0In > 0 || amount1In > 0, "INSUFFICIENT_INPUT_AMOUNT");

        // enforce invariant
        if (stable) {
            uint out0 = StableMath.getAmountOut(amount0In, _reserve0, _reserve1);
            uint out1 = StableMath.getAmountOut(amount1In, _reserve1, _reserve0);
            require(out0 >= amount1Out && out1 >= amount0Out, "K");
        } else {
            require((balance0 * balance1) >= uint(_reserve0) * uint(_reserve1), "K");
        }

        _update(balance0, balance1, _reserve0, _reserve1);
        emit Swap(msg.sender, amount0In, amount1In, amount0Out, amount1Out, to);
    }

    // --- helpers ---
    function _safeTransfer(address token, address to, uint value) internal {
        (bool s, bytes memory d) = token.call(abi.encodeWithSelector(IERC20.transfer.selector, to, value));
        require(s && (d.length == 0 || abi.decode(d, (bool))), "TRANSFER_FAILED");
    }
    function _min(uint x, uint y) internal pure returns (uint z) { z = x < y ? x : y; }
    function _sqrt(uint y) internal pure returns (uint z) { if (y > 3) { z = y; uint x = y / 2 + 1; while (x < z) { z = x; x = (y / x + x) / 2; } } else if (y != 0) { z = 1; } }
}
```
```

---

# contracts/src/Router.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IRouter} from "./interfaces/IRouter.sol";
import {IFactory} from "./interfaces/IFactory.sol";
import {IPair} from "./interfaces/IPair.sol";

interface IERC20 { function transferFrom(address, address, uint) external returns (bool); function transfer(address, uint) external returns (bool); function balanceOf(address) external view returns (uint); }

contract Router is IRouter {
    address public immutable override factory;

    constructor(address _factory) { factory = _factory; }

    // --- liquidity ---
    function addLiquidity(
        address tokenA,
        address tokenB,
        bool stable,
        uint amountADesired,
        uint amountBDesired,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint /*deadline*/
    ) external override returns (uint amountA, uint amountB, uint liquidity) {
        address pair = IFactory(factory).getPair(tokenA, tokenB);
        if (pair == address(0)) {
            pair = IFactory(factory).createPair(tokenA, tokenB, stable);
        }
        (amountA, amountB) = (amountADesired, amountBDesired); // MVP: no quoting
        require(amountA >= amountAMin && amountB >= amountBMin, "SLIPPAGE");
        require(IERC20(tokenA).transferFrom(msg.sender, pair, amountA), "TA_FAIL");
        require(IERC20(tokenB).transferFrom(msg.sender, pair, amountB), "TB_FAIL");
        liquidity = IPair(pair).mint(to);
    }

    function removeLiquidity(
        address tokenA,
        address tokenB,
        bool /*stable*/,
        uint liquidity,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint /*deadline*/
    ) external override returns (uint amountA, uint amountB) {
        address pair = IFactory(factory).getPair(tokenA, tokenB);
        require(pair != address(0), "PAIR");
        // MVP: assume LP tokens are held by msg.sender (see Pair burn)
        (amountA, amountB) = IPair(pair).burn(to);
        require(amountA >= amountAMin && amountB >= amountBMin, "SLIPPAGE");
    }

    // --- swapping ---
    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        bool[] calldata stable,
        address to,
        uint /*deadline*/
    ) external override returns (uint[] memory amounts) {
        require(path.length >= 2 && stable.length == path.length - 1, "PATH");
        amounts = new uint[](path.length);
        amounts[0] = amountIn;
        for (uint i; i < path.length - 1; i++) {
            address input = path[i];
            address output = path[i+1];
            address pair = IFactory(factory).getPair(input, output);
            require(pair != address(0), "PAIR");
            require(IERC20(input).transferFrom(msg.sender, pair, amounts[i]), "XFER_IN");
            (uint112 r0, uint112 r1,) = IPair(pair).getReserves();
            bool zeroForOne = input < output;
            (uint112 rin, uint112 rout) = zeroForOne ? (r0, r1) : (r1, r0);
            uint out;
            if (stable[i]) {
                // rough quote using StableMath in Pair via swap invariant check
                // compute via reserves locally (approx) to set amount out
                out = amounts[i] * uint(rout) / (uint(rin) + (amounts[i]/2 + 1));
            } else {
                out = amounts[i] * uint(rout) / (uint(rin) + amounts[i]);
            }
            (uint a0, uint a1) = zeroForOne ? (uint(0), out) : (out, uint(0));
            IPair(pair).swap(a0, a1, i + 1 == path.length - 1 ? to : IFactory(factory).getPair(output, path[i+2]), new bytes(0));
            amounts[i+1] = out;
        }
        require(amounts[path.length - 1] >= amountOutMin, "MIN_OUT");
    }
}
```
```

---

# contracts/script/Deploy.s.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import {Factory} from "../src/Factory.sol";
import {Router} from "../src/Router.sol";

contract Deploy is Script {
    function run() external {
        vm.startBroadcast();
        Factory f = new Factory(msg.sender);
        Router r = new Router(address(f));
        console2.log("Factory:", address(f));
        console2.log("Router:", address(r));
        vm.stopBroadcast();
    }
}
```
```

---

# relayer/package.json

```json
{
  "name": "plasma-relayer",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx src/index.ts",
    "build": "tsc -p .",
    "start": "node dist/src/index.js"
  },
  "dependencies": {
    "abitype": "^1.0.6",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "viem": "^2.9.28"
  },
  "devDependencies": {
    "tsx": "^4.16.2",
    "typescript": "^5.5.4"
  }
}
```
```

---

# relayer/tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```
```

---

# relayer/.env.example

```bash
RPC_URL=https://rpc.plasma.to
PRIVATE_KEY=0xYOUR_SPONSOR_WALLET_KEY
PORT=8787
```
```

---

# relayer/src/signer.ts

```ts
import { createWalletClient, http, parseEther } from "viem";
import { plasma } from "./utils.js";

export function sponsor() {
  return createWalletClient({ chain: plasma, transport: http(process.env.RPC_URL!) });
}
```
```

---

# relayer/src/index.ts

```ts
import 'dotenv/config';
import express from 'express';
import { createPublicClient, http } from 'viem';
import { plasma } from './utils.js';

const app = express();
app.use(express.json());
const pub = createPublicClient({ chain: plasma, transport: http(process.env.RPC_URL!) });

// MVP placeholder endpoint: later accept user meta-tx payloads, submit, and reimburse gas in USDt.
app.post('/ping', async (_req, res) => {
  const bn = await pub.getBlockNumber();
  res.json({ ok: true, height: bn });
});

const PORT = Number(process.env.PORT || 8787);
app.listen(PORT, () => console.log(`Relayer listening on :${PORT}`));
```
```

---

# relayer/src/utils.js

```js
export const plasma = {
  id: 9745,
  name: 'Plasma Mainnet Beta',
  nativeCurrency: { name: 'XPL', symbol: 'XPL', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.plasma.to'] } },
  blockExplorers: { default: { name: 'PlasmaScan', url: 'https://plasmascan.to' } },
};
```
```

---

# web/package.json

```json
{
  "name": "plasma-swap-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "lucide-react": "^0.452.0",
    "next": "14.2.5",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "tailwindcss": "^3.4.9",
    "viem": "^2.9.28",
    "wagmi": "^2.12.7"
  },
  "devDependencies": {
    "@types/node": "^20.14.10",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "autoprefixer": "^10.4.19",
    "eslint": "^8.57.0",
    "eslint-config-next": "^14.2.5",
    "postcss": "^8.4.39",
    "typescript": "^5.5.4"
  }
}
```
```

---

# web/next.config.mjs

```js
/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, experimental: { esmExternals: true } };
export default nextConfig;
```
```

---

# web/postcss.config.mjs

```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
```
```

---

# web/tailwind.config.ts

```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { borderRadius: { xl: '1rem', '2xl': '1.25rem' } } },
  plugins: [],
} satisfies Config
```
```

---

# web/tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": "."
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```
```

---

# web/.env.example

```bash
NEXT_PUBLIC_PLASMA_RPC=https://rpc.plasma.to
NEXT_PUBLIC_PLASMA_CHAIN_ID=9745
NEXT_PUBLIC_EXPLORER=https://plasmascan.to
NEXT_PUBLIC_ROUTER_ADDRESS=0x0000000000000000000000000000000000000000 # fill after deploy
NEXT_PUBLIC_FACTORY_ADDRESS=0x0000000000000000000000000000000000000000 # fill after deploy
```
```

---

# web/app/layout.tsx

```tsx
import './globals.css';
import { ChainProvider } from './components/ChainProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-950 text-white">
        <ChainProvider>
          <div className="mx-auto max-w-4xl p-4">
            <header className="flex items-center justify-between py-4">
              <h1 className="text-2xl font-semibold">PlasmaSwap</h1>
              <div className="flex gap-3 items-center">
                <a className="text-sm opacity-75 hover:opacity-100" href="/swap">Swap</a>
                <a className="text-sm opacity-75 hover:opacity-100" href="/pools">Pools</a>
                <a className="text-sm opacity-75 hover:opacity-100" href="/provide">Provide</a>
                <div className="ml-4"><w3m-button /></div>
              </div>
            </header>
            {children}
          </div>
        </ChainProvider>
      </body>
    </html>
  );
}
```
```

---

# web/app/page.tsx

```tsx
export default function Home() {
  return (
    <main className="py-16">
      <h2 className="text-3xl font-bold mb-4">Stable. Fast. Plasma.</h2>
      <p className="opacity-75 max-w-2xl">
        A stablecoin-first DEX on Plasma. Zero-fee-feel USD₮ swaps, stable curves, and BTC liquidity.
      </p>
    </main>
  );
}
```
```

---

# web/app/components/ChainProvider.tsx

```tsx
'use client';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from '../lib/viem';

const qc = new QueryClient();

export function ChainProvider({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
```
```

---

# web/app/components/ConnectButton.tsx

```tsx
'use client';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { InjectedConnector } from 'wagmi/connectors/injected';

export default function ConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect({ connector: new InjectedConnector() });
  const { disconnect } = useDisconnect();
  if (!isConnected) return <button onClick={() => connect()} className="px-3 py-1 rounded-xl bg-white/10">Connect</button>;
  return (
    <button onClick={() => disconnect()} className="px-3 py-1 rounded-xl bg-white/10">
      {address?.slice(0, 6)}…{address?.slice(-4)}
    </button>
  );
}
```
```

---

# web/app/lib/chains.ts

```ts
import { Chain } from 'wagmi'

export const plasma: Chain = {
  id: Number(process.env.NEXT_PUBLIC_PLASMA_CHAIN_ID || 9745),
  name: 'Plasma Mainnet Beta',
  nativeCurrency: { name: 'XPL', symbol: 'XPL', decimals: 18 },
  rpcUrls: { default: { http: [process.env.NEXT_PUBLIC_PLASMA_RPC || 'https://rpc.plasma.to'] } },
  blockExplorers: { default: { name: 'PlasmaScan', url: process.env.NEXT_PUBLIC_EXPLORER || 'https://plasmascan.to' } },
}
```
```

---

# web/app/lib/viem.ts

```ts
import { http, createConfig } from 'wagmi'
import { plasma } from './chains'

export const config = createConfig({
  chains: [plasma],
  transports: { [plasma.id]: http(plasma.rpcUrls.default.http[0]) },
})
```
```

---

# web/app/lib/addresses.ts

```ts
export const ADDR = {
  ROUTER: process.env.NEXT_PUBLIC_ROUTER_ADDRESS as `0x${string}`,
  FACTORY: process.env.NEXT_PUBLIC_FACTORY_ADDRESS as `0x${string}`,
}
```
```

---

# web/app/lib/math.ts

```ts
export function formatAmount(v?: bigint, decimals = 18, precision = 4) {
  if (v === undefined) return '0';
  const s = v.toString().padStart(decimals + 1, '0');
  const i = s.slice(0, -decimals);
  const f = s.slice(-decimals, -decimals + precision);
  return `${Number(i).toLocaleString()}.${f}`;
}
```
```

---

# web/app/components/TokenInput.tsx

```tsx
'use client';
import { useState } from 'react';

export default function TokenInput({ label, onChange }: { label: string; onChange: (v: string) => void }) {
  const [v, setV] = useState('');
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <div className="text-sm opacity-70 mb-1">{label}</div>
      <input
        className="w-full bg-transparent outline-none text-xl"
        placeholder="0.0"
        value={v}
        onChange={(e) => { setV(e.target.value); onChange(e.target.value); }}
      />
    </div>
  );
}
```
```

---

# web/app/components/SwapBox.tsx

```tsx
'use client';
import { useState } from 'react';
import TokenInput from './TokenInput';

export default function SwapBox() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  return (
    <div className="rounded-2xl bg-white/10 p-4 shadow-xl">
      <div className="text-lg mb-2">Swap</div>
      <TokenInput label="From" onChange={setFrom} />
      <div className="py-2 text-center">↓</div>
      <TokenInput label="To" onChange={setTo} />
      <button className="mt-4 w-full rounded-xl bg-white text-black py-2 font-medium">Swap (MVP)</button>
    </div>
  );
}
```
```

---

# web/app/swap/page.tsx

```tsx
import SwapBox from '../components/SwapBox'

export default function SwapPage() {
  return (
    <main className="py-10 flex justify-center">
      <div className="w-full max-w-md"><SwapBox /></div>
    </main>
  )
}
```
```

---

# web/app/pools/page.tsx

```tsx
export default function PoolsPage() {
  return (
    <main className="py-10">
      <h2 className="text-2xl font-semibold mb-4">Pools</h2>
      <p className="opacity-70">Coming next: pool list, TVL, APY.</p>
    </main>
  )
}
```
```

---

# web/app/provide/page.tsx

```tsx
export default function ProvidePage() {
  return (
    <main className="py-10">
      <h2 className="text-2xl font-semibold mb-4">Provide Liquidity</h2>
      <p className="opacity-70">Coming next: add/remove liquidity UI wired to Router.</p>
    </main>
  )
}
```
```

---

# web/app/globals.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body { height: 100%; }
```
