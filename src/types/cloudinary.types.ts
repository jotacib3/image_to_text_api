export interface CloudinaryResponse {
  secure_url: string;
  info: {
    ocr: {
      adv_ocr: {
        status: string;
        data: Array<{
          textAnnotations: Array<{
            description: string;
          }>;
        }>;
      };
    };
  };
}

export interface TextExtractionResponse {
  imageUrl: string;
  extractedText: string;
}

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}