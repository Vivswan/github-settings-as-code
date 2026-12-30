import { describe, expect, test } from "bun:test";
import {
  Decrypter,
  generateIdentity,
  generateX25519Identity,
  identityToRecipient,
} from "age-encryption";
import { err, ok } from "neverthrow";
import {
  ARTIFACT_FILE,
  ARTIFACT_NAME,
  type ArtifactUploader,
  deliverArtifactReport,
  encryptReport,
  parseRecipient,
} from "../../src/report/artifact-report.js";

/** The two key kinds `age-keygen` prints by default: X25519 (`age1...`) before 1.4, post-quantum hybrid (`age1pq1...`) since. */
const RECIPIENT_KINDS: Array<
  [name: string, generate: () => Promise<string>, postQuantum: boolean]
> = [
  ["an X25519 recipient", generateX25519Identity, false],
  ["a post-quantum hybrid recipient", generateIdentity, true],
];

/** typage's public age1tagpq1 vector, in lines the file size check allows; a bech32 string has no natural break. */
const HYBRID_TAGGED_VECTOR = [
  "age1tagpq1m3e4wvp6hzcrn9exhy0ae3xfx2sjymp594k3tg7j4dpmj922we65vtnmrt2pyallax8669zqkr",
  "2pmfchptr4n38kug2xmcmp3adk2lnjqu00x5kxz5pvhmrltvfh9wuq973pcx35cnq8syn9qd3tzpehgztl4x",
  "pzr3tpd67g8af9trnjpc05gh7wu536aq4qt2y8zhsm4tvrfpsfl36qs5fpzysnk3sp9w77qzeg49357xex40",
  "v4s2lvt620swyys7u8yxdcnu4rkkwxdmt55gsuc3h5c5swahnegjgqwc60hn085ec3sjztwm45l44y3j2at9",
  "t6v9zra4ek3kek6waecqm98yaxl37w0d2zra626nz63jdm5sg59w7lyptw83zm6fntd8d0x03a9z6h9prfgp",
  "ygzar6zrxjcrt4cdctk2mhf95s4a6v4zklfd49xhpsaeujm57thx2x3e3hwzc86ftfhmq5mkxxz3d6r8ws24",
  "xj4qfn73eyezg2wy094e3why592pghz27ruq3vkyegrv80eftnw9wqzwgvnwyseaus0yt84fylzrpzp6x2fg",
  "uxuqjmgudr8xd33qm30evdpxd3jvjg8qh4q60kyq80jgff369k7nrepdc38grd2dava520excqp0ey0x39kh",
  "x8ry03yffcatgv84fsx5j49djpapedsy693zute5xv5g2ewzrlj5se7akvkc4g4vmzhputpq8eyj9wz5dz6q",
  "tn7g3cfpd95nahw4ytspan0feyye04dcylv24ege7zkaj004gjwcxqxfqu2quawa83sx452jqjn8t48czp0x", // typos: ignore
  "spwgnmvjyhttzzy6nhq8xzkdwnvsfefkwva6asrqc93zjn4rly5gnlv93xy3uzmr39szvjnf63426qzyeyvg",
  "uc4vdcquwgsxgq236afcpqz866ny4tn7ckc0umefj242rt5vtvwqzzrvfev2mpvqcufp9pqvefyv4ftyuhga",
  "usfzuaadsczeykmft5wv3frzgrcp9ztr93h478ke4t86spp2uhyjkj73mp9g92ddk2fpv7v3njzsqgwhq378",
  "9sqrgkskehn0zjscckhwftyq4vet7vrlx2hs5kd9cwnq6t0djffhh3zquh4j3p0yaj9z2rc9wykg0usqw798",
  "3rrgur9jg8rnnqypwcz2lyclnnc705fc5g3an93ps60q6mxqp85u0ewtxdjlqcks84yduft0a0g6e7naew3v",
  "9u2d08knarvajn8q3gq9pgxde3s7nx94lus48wwvw2xjm7k82tvylec2393jdsuvch2xpe77w8hpv9nvsxfs",
  "rs270njpmfvpmgyk2cffl9tjp3qqcc4dfkf5rme2dg0x7ew8g39www5smm705q5da4eqvnqwrkavtq6xje9s",
  "s38hnkglz4eddz8f5qruvqmq2ff9l22gwkv8h432rdkysy0grkul8e2fedvkyyapfxt760udcgu92m54wl9y",
  "avmj4ga3ph9r5n99cjrq6wj5v33x33fe5vkjvfwnnt40wuv2hyexc9f4ylyqv9ldqq9epd4yuv8vrsfx2qy2",
  "kqz08kqhnzspy6s0x8fa5c2xkg5y2q0rvz4vnk7rp0acg6eksc3t7cxnn8y7glkjsqja3p56uz6vvhcw55d3",
  "ysad0hvsqxpjnc7svenf2gc5xn5kyr0et2vvyruxlnpqcdpqh9pzplumy5yzjxftyzh9ujfw0jq7ee60zx2x",
  "23p0jzyh9dvmly8p9h9ysptlqu7kwnejd65dnr75a0np2fvke8xen38r57w6z3wz3mycjmmn267wwxndfh9j",
  "dps7uxtct2wwfgamkpa5ap8s96lhfjztpwcm6fguhphu38yunu2v4vz3syzrvgwtqpemkewzp766nyu6texx",
  "vjlaemnhyyqutkcy6a42vqfsz49rw5wr4gt70r4vdaasehqjg46fnyts4sthrxadfllha3avu49wsj2c4jx",
].join("");

/** The tagged recipients of hardware plugins, by typage's public test vectors (tests/tag.test.ts, from the C2SP age spec), and the age 1.4 stanza each is sealed with. */
const TAGGED_VECTORS: Array<[name: string, recipient: string, stanza: string]> = [
  [
    "an age1tag1 recipient",
    "age1tag1qt8lw0ual6avlwmwatk888yqnmdamm7xfd0wak53ut6elz5c4swx2yqdj4e", // gitleaks:allow
    "p256tagv2",
  ],
  ["an age1tagpq1 recipient", HYBRID_TAGGED_VECTOR, "mlkem768p256tagv2"],
];

async function keypair(
  generate: () => Promise<string>,
): Promise<{ identity: string; recipient: string }> {
  const identity = await generate();
  return { identity, recipient: await identityToRecipient(identity) };
}

function captureUploader(): {
  uploader: ArtifactUploader;
  uploads: Array<{ name: string; file: { name: string; data: Uint8Array } }>;
} {
  const uploads: Array<{ name: string; file: { name: string; data: Uint8Array } }> = [];
  return {
    uploader: {
      async upload(name, file) {
        uploads.push({ name, file });
        return { uploaded: true as const };
      },
    },
    uploads,
  };
}

describe("encryptReport", () => {
  test.each(RECIPIENT_KINDS)(
    "seals a report for %s and the age library's own decrypter recovers it, as the private-report docs promise",
    async (_name, generate, postQuantum) => {
      const { identity, recipient } = await keypair(generate);
      expect(recipient.startsWith("age1pq1")).toBe(postQuantum);
      const ciphertext = await encryptReport(recipient, "the private report body");
      // Buffer.includes is a subsequence search; Uint8Array toContain compares elements and would pass with the plaintext bytes present.
      expect(Buffer.from(ciphertext).includes(Buffer.from("private"))).toBe(false);
      const decrypter = new Decrypter();
      decrypter.addIdentity(identity);
      expect(await decrypter.decrypt(ciphertext, "text")).toBe("the private report body");
    },
  );

  test.each(TAGGED_VECTORS)(
    "seals %s with age 1.4's v2 stanza",
    async (_name, recipient, stanza) => {
      const header = new TextDecoder().decode(
        (await encryptReport(recipient, "report")).subarray(0, 200),
      );
      // The header is text: the version line, then one stanza line per recipient, `-> <type> <arguments>`.
      expect(header.split("\n")[1]).toStartWith(`-> ${stanza} `);
    },
  );
});

describe("parseRecipient", () => {
  const REJECTED = err({ code: "age-recipient-invalid", reason: expect.any(String) });
  test.each<[name: string, recipient: string | (() => Promise<string>), verdict: unknown]>([
    ...RECIPIENT_KINDS.map(([name, generate]): [string, () => Promise<string>, unknown] => [
      name,
      async () => (await keypair(generate)).recipient,
      ok(),
    ]),
    ["an empty string", "", REJECTED],
    ["a truncated recipient", "age1shortandinvalid", REJECTED], // gitleaks:allow
    ["a secret key", "AGE-SECRET-KEY-1NOTPUBLIC", REJECTED],
  ])("%s: accepted, or rejected with the library's reason", async (_name, recipient, verdict) => {
    const input = typeof recipient === "string" ? recipient : await recipient();
    expect<unknown>(parseRecipient(input)).toEqual(verdict);
  });
});

describe("deliverArtifactReport", () => {
  test("hands the uploader port ciphertext under the fixed artifact names", async () => {
    const { identity, recipient } = await keypair(generateX25519Identity);
    const { uploader, uploads } = captureUploader();
    const result = await deliverArtifactReport(uploader, "secret document", recipient);
    expect(result).toEqual({ uploaded: true });
    expect(uploads).toHaveLength(1);
    expect(uploads[0]?.name).toBe(ARTIFACT_NAME);
    expect(uploads[0]?.file.name).toBe(ARTIFACT_FILE);
    // The port only ever sees ciphertext, and it decrypts back to the document.
    const data = uploads[0]?.file.data as Uint8Array;
    expect(new TextDecoder().decode(data)).not.toContain("secret document");
    const decrypter = new Decrypter();
    decrypter.addIdentity(identity);
    expect(await decrypter.decrypt(data, "text")).toBe("secret document");
  });

  test.each<[string, ArtifactUploader]>([
    [
      "answers failed",
      {
        async upload() {
          return { failed: "Unable to get the ACTIONS_RUNTIME_TOKEN env variable" };
        },
      },
    ],
    [
      "throws instead of answering",
      {
        async upload() {
          throw new Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");
        },
      },
    ],
  ])(
    "an uploader that %s is one warning carrying its reason, never a throw",
    async (_how, uploader) => {
      const { recipient } = await keypair(generateX25519Identity);
      expect(await deliverArtifactReport(uploader, "doc", recipient)).toEqual({
        warning:
          "could not upload the private report artifact: Unable to get the ACTIONS_RUNTIME_TOKEN " +
          "env variable. Re-run, or set private-report: none if it persists",
      });
    },
  );

  test("a malformed recipient is a warning and the uploader is never called", async () => {
    const { uploader, uploads } = captureUploader();
    const result = await deliverArtifactReport(uploader, "doc", "not-a-key");
    // The middle of the warning is the age library's own wording, so only our prefix and advice are pinned.
    expect(result).toEqual({
      warning: expect.stringMatching(
        /^could not upload the private report artifact: .+\. Re-run, or set private-report: none if it persists$/,
      ),
    });
    expect(uploads).toEqual([]);
  });
});
