# Evidence — Stellar testnet run

Run at 2026-12-13T04:59:57.052Z via `npm run demo`.

| Party | Account |
|---|---|
| sponsor | `GAU3V7EXFZGPGUBHXBKKSBE4FERFBWKJ3V7JUSGIUORU24ADINK7M2PT` |
| agent | `GAUUQEFYN4L7WRYXNMFE4VRSNHASWYGWJJKVGXI3AHM5BIFHMH3ISLGA` |
| arbiter | `GC7NAU65HBRILYEINOFDFMC6CI6UT3VNSFAV6ACFC7UQUY7VMOESERP4` |
| registry | `GDZZRCMM5DFQYYR6CZV4KKC5DS64EWVATRD3XKEQIQAZ576BXIQUKQFU` |
| escrow b1 | `GA3JB6HJO6NSPIJUKLRTP5KRBGPITLYRZFHYWDH6F2KAKSVSBVDDKU2Y` (merged) |
| escrow b2 | `GBBQVGKSXVE75I72CAXJ7ZVMYKBX4JEAHTU2Q42YDH3L4KFIJPHJODA2` (merged) |

| Step | Transaction |
|---|---|
| 1. Sponsor funds escrow | [016630072370…](https://stellar.expert/explorer/testnet/tx/016630072370316ea81616aa83b2c85d25a412cbfdc408233ff7361bdf043405) |
| 2. Escrow locked as 2-of-3 multisig (master key disabled) | [45268ea2eba4…](https://stellar.expert/explorer/testnet/tx/45268ea2eba406594c2219592e1d56d74fb3d4df1fa9ace07ebf46ab476ce3bd) |
| 3. Agent anchors proof-of-work hash on-chain | [a4f175938ee8…](https://stellar.expert/explorer/testnet/tx/a4f175938ee89acb53e6b31a222183c1a86f70201fd29bd34dd4b8980477c971) |
| 4. Release 25 XLM to agent (sponsor + agent signatures) | [e32200632fa9…](https://stellar.expert/explorer/testnet/tx/e32200632fa98ee8a0f924f35aaa1ce9bfa542b034fb6a038e56316fa0a09a08) |
| 5. Escrow account merged away, reserve reclaimed | [cac8a2f36b6d…](https://stellar.expert/explorer/testnet/tx/cac8a2f36b6d1c9b276d008b1fd96977c3fdda5f9fc479d390ed8f13514e15df) |
| 6. Reputation registry updated | [50a5e05da719…](https://stellar.expert/explorer/testnet/tx/50a5e05da7197dd65de69d08f0980bebf008405ef4298eb8e7e7ad476d43ec20) |
| 7. Sponsor funds escrow | [b081050bcd34…](https://stellar.expert/explorer/testnet/tx/b081050bcd343e8527090a68e4d93f92341bb2b42b5bb73393248575f059a213) |
| 8. Escrow locked as 2-of-3 multisig | [82b6c9ec45df…](https://stellar.expert/explorer/testnet/tx/82b6c9ec45dfe367195857d26909b09962f66fd999e72c87a46a76b915f74c4d) |
| 9. Refund 10 XLM to sponsor after deadline (sponsor + arbiter) | [299c6a7d953c…](https://stellar.expert/explorer/testnet/tx/299c6a7d953c70dfb0330d5db3145ef80e60b98f94dcc117cb7bdec7592eed7a) |
| 10. Escrow account merged away, reserve reclaimed | [58ef8de211ef…](https://stellar.expert/explorer/testnet/tx/58ef8de211ef5dec388c1b612b502079ddc52d610115fa54fb4d4d522835e68f) |
