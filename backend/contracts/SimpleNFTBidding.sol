// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SimpleNFTBidding is ERC721URIStorage, Ownable {
    uint256 public tokenCounter = 0;

    struct NFT {
        uint256 tokenId;
        address owner;
        address creator;
        uint256 minBid;
        bool isListed;
    }

    mapping(uint256 => NFT) public nfts;

    event NFTCreated(uint256 indexed tokenId, address owner, uint256 minBid, string tokenURI);
    event BidPlaced(uint256 indexed tokenId, address bidder, uint256 amount);

    constructor() ERC721("MyNFTBidding", "MNFT") Ownable(msg.sender) {}

    // Create a new NFT with minimum bid
    function createNFT(string memory _tokenURI, uint256 _minBid) public {
        uint256 newTokenId = tokenCounter;
        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, _tokenURI);

        nfts[newTokenId] = NFT({
            tokenId: newTokenId,
            owner: msg.sender,
            creator: msg.sender,
            minBid: _minBid,
            isListed: true
        });

        tokenCounter++;

        emit NFTCreated(newTokenId, msg.sender, _minBid, _tokenURI);
    }

    // Place a bid (buy the NFT)
    function placeBid(uint256 _tokenId) external payable {
        NFT memory nft = nfts[_tokenId];
        require(nft.isListed, "NFT not listed for bidding");
        require(msg.value >= nft.minBid, "Bid below minimum");

        // Transfer ETH to the seller
        payable(nft.owner).transfer(msg.value);

        // Transfer NFT to the buyer
        _safeTransfer(nft.owner, msg.sender, _tokenId, "");

        // Update struct data
        nfts[_tokenId].owner = msg.sender;
        nfts[_tokenId].isListed = false;

        emit BidPlaced(_tokenId, msg.sender, msg.value);
    }

    // Get NFT details
    function getNFTDetails(uint256 _tokenId)
        public
        view
        returns (
            address owner,
            address creator,
            uint256 minBid,
            bool isListed,
            string memory uri
        )
    {
        require(_ownerOf(_tokenId) != address(0), "Token does not exist");

        NFT memory nft = nfts[_tokenId];
        owner = nft.owner;
        creator = nft.creator;
        minBid = nft.minBid;
        isListed = nft.isListed;
        uri = super.tokenURI(_tokenId);
    }
}
