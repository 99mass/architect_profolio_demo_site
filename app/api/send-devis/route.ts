import { createServiceRoleClient } from '@/lib/supabase/server'
import { sendEmail } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const { name, email, phone, projectType, message } = await request.json();

    // Validation
    if (!name || !email || !phone || !projectType || !message) {
      return Response.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    const supabase = createServiceRoleClient();

    // Sauvegarder dans Supabase
    const { error: dbError } = await supabase
      .from('quote_requests')
      .insert({
        name,
        email,
        phone,
        project_type: projectType,
        message,
        status: 'new',
      });

    if (dbError) {
      console.error('Erreur Supabase:', dbError);
      return Response.json(
        { error: 'Erreur lors de la sauvegarde' },
        { status: 400 }
      );
    }

    console.log('Demande sauvegardee dans Supabase');

    // Email to admin (Gmail SMTP)
    const owner =  process.env.GMAIL_USER
    await sendEmail({
      to: owner,
      subject: `Nouvelle demande de devis - ${projectType}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: white; padding: 30px; border-radius: 8px; border-left: 4px solid #B87333;">
            <h2 style="color: #1C1C1C; margin-top: 0;">Nouvelle demande de devis</h2>
            
            <div style="margin: 20px 0; padding: 15px; background-color: #f9f9f9; border-radius: 4px;">
              <p><strong>Nom:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Telephone:</strong> ${phone}</p>
              <p><strong>Type de projet:</strong> ${projectType}</p>
            </div>
            
            <div style="margin: 20px 0;">
              <h3 style="color: #B87333;">Description du projet:</h3>
              <p style="white-space: pre-wrap; color: #666;">${message}</p>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
              <p style="color: #999; font-size: 12px;">
                Repondez directement a cette personne a: ${email}
              </p>
            </div>
          </div>
        </div>
      `,
      replyTo: email,
    })

    console.log('Email admin envoye');
    console.log('Demande completement traitee');
    return Response.json(
      { success: true, message: 'Demande enregistree avec succes' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erreur:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Erreur serveur' },
      { status: 500 }
    );
  }
}
