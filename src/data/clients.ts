const clientImageFiles = [
  "Ayra Desk.jpg",
  "ca_nandini ( Nandini Agrawal).jpg",
  "Google.jpg",
  "ikiru.jpg",
  "Ishan Sharma.jpg",
  "MarkitUp.jpg",
  "Murrad on Run.jpg",
  "Mutual Funds with Groww.jpg",
  "NxtWave Academy.jpg",
  "NxtWave.jpg",
  "Rahul Pandey.jpg",
  "Rayi.jpg",
  "Rohith Salim.jpg",
  "Sheryians Coding School.jpg",
  "Unwired by Motilal Oswal.jpg",
  "Youtube-for-brands.jpg",
];

export const clients = clientImageFiles.map((file) => ({
  src: `/clients/${encodeURIComponent(file)}`,
  name: file
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim(),
}));
