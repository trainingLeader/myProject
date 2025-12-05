"""
Firebase Authentication service.
"""
from typing import Optional, Dict, Any
import firebase_admin
from firebase_admin import auth, credentials
from app.core.config import settings
import os


class FirebaseAuthService:
    """Service for Firebase Authentication."""
    
    _initialized = False
    
    @classmethod
    def initialize(cls):
        """Initialize Firebase Admin SDK."""
        if not cls._initialized:
            try:
                cred_path = settings.FIREBASE_CREDENTIALS_PATH
                if os.path.exists(cred_path):
                    cred = credentials.Certificate(cred_path)
                    firebase_admin.initialize_app(cred)
                else:
                    # Use default credentials (for development)
                    firebase_admin.initialize_app()
                cls._initialized = True
            except Exception as e:
                print(f"Warning: Firebase initialization failed: {e}")
    
    @classmethod
    async def verify_token(cls, token: str) -> Optional[Dict[str, Any]]:
        """
        Verify Firebase ID token.
        
        Args:
            token: Firebase ID token
            
        Returns:
            Decoded token claims or None if invalid
        """
        cls.initialize()
        
        if not token or not token.strip():
            print("Warning: Empty token provided")
            return None
        
        try:
            decoded_token = auth.verify_id_token(token)
            return decoded_token
        except Exception as e:
            import logging
            logging.error(f"Firebase token verification failed: {str(e)}")
            print(f"Firebase token verification failed: {str(e)}")
            return None
    
    @classmethod
    async def get_user_by_uid(cls, uid: str) -> Optional[Dict[str, Any]]:
        """
        Get user information by Firebase UID.
        
        Args:
            uid: Firebase user UID
            
        Returns:
            User record or None
        """
        cls.initialize()
        
        try:
            user = auth.get_user(uid)
            return {
                "uid": user.uid,
                "email": user.email,
                "display_name": user.display_name,
                "photo_url": user.photo_url,
                "email_verified": user.email_verified
            }
        except Exception as e:
            return None


firebase_auth_service = FirebaseAuthService()

