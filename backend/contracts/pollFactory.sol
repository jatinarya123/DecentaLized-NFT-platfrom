// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./creatPoll.sol";

contract VotingFactory {
    address[] public allPolls;

    event PollCreated(address indexed pollAddress, string pollName, address creator);

    function createPoll(
        string memory _pollName,
        string[] memory _candidates,
        uint _durationInMinutes
    ) public {
        VotingPoll newPoll = new VotingPoll(
            _pollName,
             _candidates,
            _durationInMinutes
        );
        allPolls.push(address(newPoll));
        emit PollCreated(address(newPoll), _pollName, msg.sender);
    }

    function getAllPolls() public view returns (address[] memory) {
        return allPolls;
    }

    function getPollCount() public view returns (uint) {
        return allPolls.length;
    }
}
