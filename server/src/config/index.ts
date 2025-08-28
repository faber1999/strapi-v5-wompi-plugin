export default {
  default: {
    publicKey: process.env.WOMPI_PUBLIC_KEY || '',
    privateKey: process.env.WOMPI_PRIVATE_KEY || '',
    webhookSecret: process.env.WOMPI_WEBHOOK_SECRET || '',
    integritySecret: process.env.WOMPI_INTEGRITY_SECRET || '',
    baseUrl: process.env.WOMPI_BASE_URL || '',
    currency: 'COP'
  },
  validator(config: any) {
    const requiredVars = [
      'publicKey',
      'privateKey', 
      'webhookSecret',
      'integritySecret',
      'baseUrl'
    ];

    const missingVars = requiredVars.filter(varName => !config[varName] || config[varName].trim() === '');

    if (missingVars.length > 0) {
      const envVarNames = {
        publicKey: 'WOMPI_PUBLIC_KEY',
        privateKey: 'WOMPI_PRIVATE_KEY',
        webhookSecret: 'WOMPI_WEBHOOK_SECRET',
        integritySecret: 'WOMPI_INTEGRITY_SECRET',
        baseUrl: 'WOMPI_BASE_URL'
      };

      const missingEnvVars = missingVars.map(varName => envVarNames[varName]);
      
      throw new Error(
        `Wompi Plugin: Faltan las siguientes variables de entorno obligatorias: ${missingEnvVars.join(', ')}`
      );
    }
  },
};
