// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EvidenceManager {
    struct Evidence {
        string fileHash;
        string cid;
        address uploader;
        uint256 timestamp;
    }

    // caseId => array of Evidence
    mapping(string => Evidence[]) public evidences;

    event EvidenceUploaded(string caseId, string fileHash, string cid, address uploader, uint256 timestamp);

    function uploadEvidence(string memory caseId, string memory fileHash, string memory cid) public {
        Evidence memory newEvidence = Evidence({
            fileHash: fileHash,
            cid: cid,
            uploader: msg.sender,
            timestamp: block.timestamp
        });

        evidences[caseId].push(newEvidence);

        emit EvidenceUploaded(caseId, fileHash, cid, msg.sender, block.timestamp);
    }

    function getEvidences(string memory caseId) public view returns (Evidence[] memory) {
        return evidences[caseId];
    }

    function getLatestEvidence(string memory caseId) public view returns (Evidence memory) {
        require(evidences[caseId].length > 0, "No evidence found for this case");
        return evidences[caseId][evidences[caseId].length - 1];
    }
}
