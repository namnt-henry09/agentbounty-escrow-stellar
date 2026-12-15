# Evidence — Stellar testnet run

Run at 2026-12-14T16:13:03.132Z via `npm run demo`.

| Party | Account |
|---|---|
| sponsor | `GAU3V7EXFZGPGUBHXBKKSBE4FERFBWKJ3V7JUSGIUORU24ADINK7M2PT` |
| agent | `GAUUQEFYN4L7WRYXNMFE4VRSNHASWYGWJJKVGXI3AHM5BIFHMH3ISLGA` |
| arbiter | `GC7NAU65HBRILYEINOFDFMC6CI6UT3VNSFAV6ACFC7UQUY7VMOESERP4` |
| registry | `GDZZRCMM5DFQYYR6CZV4KKC5DS64EWVATRD3XKEQIQAZ576BXIQUKQFU` |
| escrow b1 | `GC2XTV36RCOGJUDINHBZHRAZ5FA36GYYJAERCJMTYTTKMMRHXYL2AIUJ` (merged) |
| escrow b2 | `GC2P4EVBKIIWZKI4CO7OVLQXJLIHDZVPW3OKRB5Z54BWIM3ABWHYBYUM` (merged) |

| Step | Transaction |
|---|---|
| 1. Sponsor funds escrow | [bf8cbefbe57b…](https://stellar.expert/explorer/testnet/tx/bf8cbefbe57bf5e20db39d1d723a0db806e968221bc70a01f0ca28610c67fa45) |
| 2. Escrow locked as 2-of-3 multisig (master key disabled) | [fedb5339ebb2…](https://stellar.expert/explorer/testnet/tx/fedb5339ebb25a57b14c2917e81fbfc8a413a65a39bc75a109e02d1713c022c5) |
| 3. Agent anchors proof-of-work hash on-chain | [17dbd338fcde…](https://stellar.expert/explorer/testnet/tx/17dbd338fcdef51b74e9ec120fda3eb0edd1b2c3cc37248e8a552a65677c73a4) |
| 4. Release 25 XLM to agent (sponsor + agent signatures) | [d3d44c65d1a1…](https://stellar.expert/explorer/testnet/tx/d3d44c65d1a143796cb10721aa30117fbbfabfe6944bf8b21ba367a8de147c04) |
| 5. Escrow account merged away, reserve reclaimed | [3be09a746241…](https://stellar.expert/explorer/testnet/tx/3be09a7462410e0909aeba55baa98d5a5f88cdf5d6849410dcc49768e7662e8e) |
| 6. Reputation registry updated | [63688559aac4…](https://stellar.expert/explorer/testnet/tx/63688559aac41c6788f631769ecad504e927feffa50d07034c72a480866e1f15) |
| 7. Sponsor funds escrow | [9b931edffc79…](https://stellar.expert/explorer/testnet/tx/9b931edffc791f184c4c901df5a90f65e1f9f1e79b3d476b38f232c48755b94e) |
| 8. Escrow locked as 2-of-3 multisig | [cf2490b368b3…](https://stellar.expert/explorer/testnet/tx/cf2490b368b39bd43811dad055a2bd1aafacf4e36d83dbdf9f4fc0a2c2c037e8) |
| 9. Refund 10 XLM to sponsor after deadline (sponsor + arbiter) | [50929bfc948a…](https://stellar.expert/explorer/testnet/tx/50929bfc948a8ae3e50cde62fd3b265f8494fc2fcbfed80c0ebfa9769851d656) |
| 10. Escrow account merged away, reserve reclaimed | [6dd1137188fa…](https://stellar.expert/explorer/testnet/tx/6dd1137188fa1b375837383a8b562b7579ae0d7011b035e44beb652310df5ebe) |
