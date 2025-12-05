// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract VotingPoll{
    struct candidate{
        string name;
        uint256 vote;
    }

    string public  pollName;
    uint256 public StartTime;
    uint256 public EndTime;
    uint256 public votes;
    address public voterAddresses;

    candidate[] public candidates;

    mapping (address => bool) public  hasVoted;

    constructor(
        string memory _pollName,
        string[] memory _candidatesName,
        uint256 _time
    ) {
        pollName = _pollName;
        StartTime = block.timestamp;
        EndTime = block.timestamp + (_time * 1 minutes);
        voterAddresses = msg.sender;

        for(uint i = 0 ; i < _candidatesName.length ; i++){
            candidates.push(candidate({
                name : _candidatesName[i],
                vote : 0
            }));
        }
    }
    function vote(uint candidateIndex) public {
        require(!hasVoted[msg.sender] , "Already Voted");
        require(EndTime >= block.timestamp , "voting has Ended");

        candidates[candidateIndex].vote++;
        hasVoted[msg.sender] = true;
        
    }
    function getAllCandidates() public view returns(candidate[] memory){
        return candidates;
    }
    function getWinner() public view returns(string memory,uint){
        uint maxVote = 0;
        uint IndexOfWinner = 0;
        for(uint i = 0 ; i < candidates.length ; i++){
            if(candidates[i].vote > maxVote){
                maxVote = candidates[i].vote;
                IndexOfWinner = i;
            }
        }
        return (candidates[IndexOfWinner].name , maxVote);

    }
    function isRunning() public view returns(bool) {
    return block.timestamp < EndTime;
}
}