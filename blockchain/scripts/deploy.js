const hre = require("hardhat");

async function main() {
  const EvidenceManager = await hre.ethers.getContractFactory("EvidenceManager");
  const evidenceManager = await EvidenceManager.deploy();

  await evidenceManager.waitForDeployment();

  console.log("EvidenceManager deployed to:", await evidenceManager.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
