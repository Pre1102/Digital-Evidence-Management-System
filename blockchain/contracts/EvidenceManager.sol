pragma solidity ^0.8.19;


contract EvidenceManager {

    struct Evidence {
        string fileHash;     
        string cid;          
        address uploader;   // Wallet address of the uploader
        uint256 timestamp;  // Time when evidence was uploaded 
    }

    // Mapping to store multiple evidences for each case
    // caseId (string) → list of Evidence
    mapping(string => Evidence[]) public evidences;

    // Event to log when new evidence is uploaded

    event EvidenceUploaded(
        string caseId,
        string fileHash,
        string cid,
        address uploader,
        uint256 timestamp
    );

    // Function to store evidence on blockchain
    function uploadEvidence(
        string memory caseId,
        string memory fileHash,
        string memory cid
    ) public {

       
        Evidence memory newEvidence = Evidence({
            fileHash: fileHash,          
            cid: cid,                     
            uploader: msg.sender,         
            timestamp: block.timestamp    
        });

        // Add the new evidence to the array for the given caseId
        evidences[caseId].push(newEvidence);

        // Emit event for logging and transparency
        emit EvidenceUploaded(
            caseId,
            fileHash,
            cid,
            msg.sender,
            block.timestamp
        );
    }

    // Function to retrieve all evidences for a specific case
    function getEvidences(string memory caseId)
        public
        view
        returns (Evidence[] memory)
    {
        return evidences[caseId]; // Return full list of evidences
    }

    // Function to retrieve the latest evidence for a case
    function getLatestEvidence(string memory caseId)
        public
        view
        returns (Evidence memory)
    {
        // Ensure at least one evidence exists
        require(
            evidences[caseId].length > 0,
            "No evidence found for this case"
        );

        // Return the last (latest) evidence in the array
        return evidences[caseId][evidences[caseId].length - 1];
    }
}