const enc = new TextEncoder();
const dec = new TextDecoder();

async function encrypt(data, password) {
    const {key, salt} = await createEncryptionKey(password);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const dataArrayBuffer = enc.encode(data);

    try {
        const encrypted = await window.crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv,
                tagLength: 128
            },
            key,
            dataArrayBuffer
        );
        return {
            iv: Array.from(iv),
            salt: Array.from(salt),
            encrypted: Array.from(new Uint8Array(encrypted))
        };

    } catch (e) {
        return null
    }
}

async function decrypt(data, password) {
    const key = await createDecryptionKey(password, data.salt);

    const iv = new Uint8Array(data.iv);
    const encrypted = new Uint8Array(data.encrypted);

    try {
        const decrypted = await window.crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv,
                tagLength: 128
            },
            key,
            encrypted
        );
        return dec.decode(decrypted);

    } catch (e) {
        return null
    }
}

/**
 * @param {string} password
 */
async function createEncryptionKey(password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const key =  await createKey(password, salt);
    return {
        key,
        salt
    }
}

/**
 * @param {string} password
 * @param {Array} salt
 */
async function createDecryptionKey(password, salt) {
    return await createKey(password, new Uint8Array(salt))
}

/**
 * @param {string} password
 * @param {Uint8Array} salt
 */
async function createKey(password, salt) {
    const passwordArrayBuffer = enc.encode(password);

    try {
        let key = await window.crypto.subtle.importKey(
            "raw",
            passwordArrayBuffer,
            {
                name: "PBKDF2",
            },
            false,
            ["deriveKey"]
        );

        return await window.crypto.subtle.deriveKey(
            {
                "name": "PBKDF2",
                salt,
                iterations: 1000,
                hash: {name: "SHA-512"}, //can be "SHA-1", "SHA-256", "SHA-384", or "SHA-512"
            },
            key,
            {
                name: "AES-GCM",
                length: 256,
            },
            false,
            ["encrypt", "decrypt"]
        )
    } catch(e) {
        return e
    }
}
