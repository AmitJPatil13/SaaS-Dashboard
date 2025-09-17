import numpy as np
import random
import time
from typing import List, Dict, Any
from uuid import uuid4
from app.schemas import MockChunkData, MockParseResponse
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class MockLlamaCloudService:
    """Mock service to simulate LlamaCloud document parsing and embedding generation"""
    
    def __init__(self):
        self.embedding_dimension = settings.mock_embedding_dimension
        self.chunk_size = settings.mock_chunk_size
        self.chunk_overlap = settings.mock_chunk_overlap
    
    def generate_mock_embedding(self) -> List[float]:
        """Generate a random embedding vector"""
        # Generate random normalized vector
        vector = np.random.normal(0, 1, self.embedding_dimension)
        # Normalize to unit length
        vector = vector / np.linalg.norm(vector)
        return vector.tolist()
    
    def extract_text_from_file(self, file_path: str, mime_type: str) -> str:
        """Extract text from uploaded file (mock implementation)"""
        try:
            if mime_type == "text/plain":
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
            elif mime_type == "application/pdf":
                # Mock PDF text extraction
                return self._mock_pdf_text()
            elif mime_type in ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
                # Mock DOCX text extraction
                return self._mock_docx_text()
            else:
                raise ValueError(f"Unsupported file type: {mime_type}")
        except Exception as e:
            logger.error(f"Text extraction error: {e}")
            return self._mock_contract_text()
    
    def _mock_pdf_text(self) -> str:
        """Generate mock PDF contract text"""
        return """
        MASTER SERVICE AGREEMENT
        
        This Master Service Agreement ("Agreement") is entered into between Company A and Company B.
        
        1. TERM AND TERMINATION
        Either party may terminate this Agreement with ninety (90) days' written notice to the other party.
        
        2. LIABILITY AND INDEMNIFICATION
        The total liability of either party shall not exceed the amount of fees paid in the twelve (12) months 
        preceding the claim. Each party agrees to indemnify and hold harmless the other party.
        
        3. CONFIDENTIALITY
        Both parties agree to maintain the confidentiality of all proprietary information shared during 
        the course of this agreement.
        
        4. PAYMENT TERMS
        Payment is due within thirty (30) days of invoice date. Late payments may incur a 1.5% monthly fee.
        
        5. INTELLECTUAL PROPERTY
        Each party retains ownership of their respective intellectual property. Any joint developments 
        shall be owned equally by both parties.
        
        6. GOVERNING LAW
        This Agreement shall be governed by the laws of the State of California.
        
        7. FORCE MAJEURE
        Neither party shall be liable for delays or failures due to circumstances beyond their reasonable control.
        
        8. AMENDMENT
        This Agreement may only be amended in writing, signed by both parties.
        
        Effective Date: January 1, 2024
        Expiration Date: December 31, 2024
        
        Company A: TechCorp Inc.
        Company B: ServicePro LLC
        
        Risk Assessment: Medium - Standard contract terms with moderate liability exposure.
        """
    
    def _mock_docx_text(self) -> str:
        """Generate mock DOCX contract text"""
        return """
        SOFTWARE LICENSE AGREEMENT
        
        This Software License Agreement is between DevSoft Solutions and Enterprise Client Corp.
        
        1. LICENSE GRANT
        DevSoft grants a non-exclusive, non-transferable license to use the software.
        
        2. RESTRICTIONS
        Client may not reverse engineer, decompile, or distribute the software.
        
        3. SUPPORT AND MAINTENANCE
        DevSoft will provide technical support and software updates for the duration of this agreement.
        
        4. WARRANTY DISCLAIMER
        The software is provided "as is" without warranties of any kind.
        
        5. LIMITATION OF LIABILITY
        DevSoft's liability is limited to the license fees paid by the client.
        
        6. TERM
        This agreement is effective for three (3) years from the execution date.
        
        Execution Date: March 15, 2024
        Expiration Date: March 15, 2027
        
        Parties: DevSoft Solutions, Enterprise Client Corp
        Risk Level: Low - Standard software license with limited liability
        """
    
    def _mock_contract_text(self) -> str:
        """Fallback mock contract text"""
        return """
        CONSULTING AGREEMENT
        
        This Consulting Agreement is between Consultant Pro and Business Corp.
        
        1. SERVICES
        Consultant will provide strategic business consulting services as outlined in Exhibit A.
        
        2. COMPENSATION
        Business Corp will pay $150 per hour for consulting services, invoiced monthly.
        
        3. TERM
        This agreement is effective for six (6) months and may be renewed by mutual consent.
        
        4. CONFIDENTIALITY
        Consultant agrees to maintain confidentiality of all business information.
        
        5. TERMINATION
        Either party may terminate with thirty (30) days written notice.
        
        Effective: June 1, 2024
        Expires: November 30, 2024
        
        Risk Score: Low
        """
    
    def chunk_text(self, text: str) -> List[str]:
        """Split text into chunks for processing"""
        # Simple chunking by sentences and character count
        sentences = text.split('.')
        chunks = []
        current_chunk = ""
        
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue
                
            # If adding this sentence would exceed chunk size, save current chunk
            if len(current_chunk) + len(sentence) > self.chunk_size and current_chunk:
                chunks.append(current_chunk.strip())
                current_chunk = sentence + "."
            else:
                current_chunk += sentence + "."
        
        # Add the last chunk if it exists
        if current_chunk.strip():
            chunks.append(current_chunk.strip())
        
        return chunks if chunks else [text[:self.chunk_size]]
    
    def extract_contract_metadata(self, text: str) -> Dict[str, Any]:
        """Extract contract metadata from text (mock implementation)"""
        # Simple keyword-based extraction
        parties = []
        expiry_date = None
        risk_score = "Low"
        contract_name = "Contract Document"
        
        # Extract parties (simple pattern matching)
        text_lower = text.lower()
        if "company a" in text_lower and "company b" in text_lower:
            parties = ["Company A", "Company B"]
        elif "techcorp" in text_lower and "servicepro" in text_lower:
            parties = ["TechCorp Inc.", "ServicePro LLC"]
        elif "devsoft" in text_lower and "enterprise" in text_lower:
            parties = ["DevSoft Solutions", "Enterprise Client Corp"]
        elif "consultant" in text_lower and "business corp" in text_lower:
            parties = ["Consultant Pro", "Business Corp"]
        
        # Extract contract type
        if "master service" in text_lower:
            contract_name = "Master Service Agreement"
        elif "software license" in text_lower:
            contract_name = "Software License Agreement"
        elif "consulting" in text_lower:
            contract_name = "Consulting Agreement"
        
        # Determine risk score based on content
        if "liability" in text_lower and "indemnif" in text_lower:
            risk_score = "Medium"
        elif "warranty disclaimer" in text_lower:
            risk_score = "Low"
        elif "termination" in text_lower and "90 days" in text_lower:
            risk_score = "Medium"
        
        return {
            "contract_name": contract_name,
            "parties": parties,
            "risk_score": risk_score,
            "extracted_at": time.time()
        }
    
    async def parse_document(self, file_path: str, filename: str, mime_type: str) -> MockParseResponse:
        """Main method to parse document and return chunks with embeddings"""
        start_time = time.time()
        
        try:
            # Extract text from file
            text = self.extract_text_from_file(file_path, mime_type)
            
            # Chunk the text
            text_chunks = self.chunk_text(text)
            
            # Create mock chunks with embeddings
            chunks = []
            for i, chunk_text in enumerate(text_chunks):
                chunk_data = MockChunkData(
                    chunk_id=f"chunk_{i}",
                    text=chunk_text,
                    embedding=self.generate_mock_embedding(),
                    metadata={
                        "page": (i // 3) + 1,  # Simulate page numbers
                        "chunk_index": i,
                        "confidence": round(random.uniform(0.8, 0.99), 2),
                        "filename": filename
                    }
                )
                chunks.append(chunk_data)
            
            processing_time = time.time() - start_time
            
            response = MockParseResponse(
                document_id=str(uuid4()),
                chunks=chunks,
                total_chunks=len(chunks),
                processing_time=processing_time
            )
            
            logger.info(f"Document parsed successfully: {len(chunks)} chunks in {processing_time:.2f}s")
            return response
            
        except Exception as e:
            logger.error(f"Document parsing error: {e}")
            raise Exception(f"Failed to parse document: {str(e)}")
    
    def generate_query_embedding(self, query: str) -> List[float]:
        """Generate embedding for search query"""
        # In a real implementation, this would use the same model as document embeddings
        # For mock, we'll generate a random vector
        return self.generate_mock_embedding()
    
    def generate_mock_answer(self, query: str, relevant_chunks: List[str]) -> str:
        """Generate a mock AI answer based on query and chunks"""
        # Simple mock responses based on query keywords
        query_lower = query.lower()
        
        if "termination" in query_lower or "terminate" in query_lower:
            return "Based on the contract terms, either party may terminate this agreement with 90 days written notice. The termination clause provides standard protection for both parties."
        
        elif "liability" in query_lower or "liable" in query_lower:
            return "The contract includes liability limitations that cap total liability to 12 months of fees. This is a standard risk mitigation clause that protects both parties from excessive damages."
        
        elif "payment" in query_lower or "pay" in query_lower:
            return "Payment terms require settlement within 30 days of invoice date. Late payments may incur additional fees as specified in the contract terms."
        
        elif "risk" in query_lower:
            return "The contract has been assessed as medium risk due to standard liability and indemnification clauses. Key risk factors include termination terms and payment obligations."
        
        elif "expir" in query_lower or "expire" in query_lower:
            return "The contract expiration date varies by agreement type. Most contracts include automatic renewal clauses unless terminated with proper notice."
        
        else:
            return f"Based on the contract analysis, I found relevant information regarding '{query}'. The contract contains standard commercial terms with appropriate risk mitigation measures."

# Create singleton instance
llamacloud_service = MockLlamaCloudService()
