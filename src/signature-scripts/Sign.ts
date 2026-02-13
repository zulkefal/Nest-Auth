

const { ethers } = require("ethers");

// Test private key (NEVER use real prod key)
const privateKey = "214cd41e6e9d11c3772fe2dd3e877ae0104f660bbc7a17bb11d174dd502ca179";
const wallet = new ethers.Wallet(privateKey);

// These MUST come from your backend (request-nonce API)
const walletAddress = "0x173Ede216e7310565C1461e64B2468594c57e6bD";
const nonce = "9508b6493ca9fc44a5205127b81fa6c1f9c44b5392d9b58766bc242c33cbdb20";

async function sign() {
    // IMPORTANT: message must EXACTLY match backend
    const message = `Sign in to MyApp
Wallet: ${walletAddress}
Nonce: ${nonce}`;

    console.log("MESSAGE_BEING_SIGNED:", JSON.stringify(message));

    const signature = await wallet.signMessage(message);
    console.log("Signature:", signature);
}

sign();
