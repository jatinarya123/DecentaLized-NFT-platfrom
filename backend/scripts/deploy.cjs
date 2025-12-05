const hre = require("hardhat");

async function main() {
    const Factory = await hre.ethers.getContractFactory("VotingFactory");
    const factory = await Factory.deploy();
    await factory.waitForDeployment();
    console.log("Contract has been Deployed :" , factory.target);
}

main().catch((error) => {
    console.error(" Error during deployment:", error);
    process.exitCode = 1;
});