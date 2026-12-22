import type { Metadata } from 'next'

import { PageHeader } from '@/components/PageHeader'
import { getSettings } from '@/lib/queries'
import { readRetentionSettings } from '@/lib/retention'

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description: 'Como o Angola Digital recolhe, usa e protege os seus dados pessoais.',
}

/*
 * NOTA: texto-base a rever por um jurista antes do lançamento. Descreve o que a aplicação FAZ hoje:
 * se mudar um serviço (email, CDN, vídeo) ou os campos dos formulários, este texto muda também.
 * Por preencher pela equipa/jurista (não se inventa aqui): denominação legal completa e NIF do responsável,
 * morada, e se é preciso comunicar ou pedir autorização à Agência de Protecção de Dados (APD) para a
 * transferência de dados para fora de Angola.
 */
export default async function PrivacyPage() {
  const settings = await getSettings().catch(() => null)
  // O prazo de conservação acompanha o que a equipa definiu no painel: o texto nunca promete o que a app não faz.
  const retention = readRetentionSettings(settings)
  const contact = settings?.contactEmail

  return (
    <>
      <PageHeader title="Privacidade" intro="Como tratamos os dados que nos envia pelos formulários deste site." />
      <div className="frame pb-28 md:pb-40">
        <div className="prose-ad lg:ml-[calc(var(--axis)-var(--margin))]">
          <h2>Quem somos</h2>
          <p>
            O responsável pelo tratamento dos dados é o Angola Digital, podcast sobre tecnologia.{' '}
            {contact ? (
              <>
                Para qualquer questão sobre os seus dados, escreva para <a href={`mailto:${contact}`}>{contact}</a>.
              </>
            ) : (
              'Para qualquer questão sobre os seus dados, use o contacto indicado no rodapé do site.'
            )}
          </p>

          <h2>Que dados recolhemos</h2>
          <p>Só recolhemos os dados que escreve nos nossos formulários:</p>
          <ul>
            <li>
              <strong>Sugerir um tema:</strong> o tema, a explicação, um convidado sugerido (opcional) e, se quiser, o
              seu nome e email.
            </li>
            <li>
              <strong>Candidatura a convidado:</strong> nome, email, telefone (opcional), profissão ou cargo,
              organização e localidade (opcionais), área de atuação, tema proposto, apresentação, biografia e
              ligações (opcionais).
            </li>
          </ul>
          <p>
            Para proteger os formulários contra spam, o seu endereço IP é verificado no momento do envio e usado
            para limitar envios repetidos. Não o guardamos junto com a sua mensagem.
          </p>
          <p>
            Contamos as visitas a artigos e eventos apenas com um número agregado, sem identificar quem os leu. Não
            usamos cookies de publicidade nem de análise. A verificação anti-spam do Cloudflare pode usar
            armazenamento técnico no seu navegador, estritamente necessário para funcionar.
          </p>

          <h2>Para que os usamos</h2>
          <p>
            Para analisar a sua sugestão ou candidatura, enviar-lhe uma confirmação de receção e, se for o caso,
            entrar em contacto consigo. A equipa recebe um aviso por email com o conteúdo do que enviou. Não vendemos
            os seus dados nem os usamos para publicidade.
          </p>

          <h2>Quem mais intervém</h2>
          <p>
            Para o site funcionar, recorremos a prestadores de serviços que podem tratar alguns dados em nosso nome:
          </p>
          <ul>
            <li>
              <strong>Cloudflare:</strong> entrega as páginas do site (CDN) e verifica nos formulários que quem envia
              é uma pessoa (Turnstile), o que implica tratar o seu endereço IP e dados técnicos do navegador.
            </li>
            <li>
              <strong>Serviço de envio de email:</strong> transporta as confirmações que lhe enviamos e os avisos à
              equipa, por isso passa pelo seu endereço de email e pelo conteúdo da mensagem.
            </li>
            <li>
              <strong>YouTube (Google):</strong> as miniaturas dos episódios são carregadas a partir do YouTube, o que
              lhe permite ver o seu endereço IP, e o vídeo só é carregado quando carrega em &ldquo;Ver&rdquo;, em
              modo de privacidade reforçada. Aplicam-se então os termos e a política de privacidade da Google.
            </li>
            <li>
              <strong>Alojamento e armazenamento:</strong> os dados e as imagens do site ficam em servidores de
              prestadores de alojamento e de armazenamento em nuvem.
            </li>
          </ul>
          <p>
            Alguns destes prestadores podem tratar dados fora de Angola. Só recorremos a eles na medida necessária
            para o site funcionar e não partilhamos os seus dados com mais ninguém, exceto se a lei o exigir.
          </p>

          <h2>Base legal e prazo</h2>
          <p>
            Tratamos os dados com base no seu consentimento, nos termos da Lei n.º 22/11 da Protecção de Dados
            Pessoais de Angola. Pode retirá-lo a qualquer momento, sem prejuízo do que já foi tratado.{' '}
            {retention.enabled
              ? `Sugestões e candidaturas que não forem aproveitadas são eliminadas ao fim de ${retention.months} ${retention.months === 1 ? 'mês' : 'meses'}, depois de a equipa ser avisada. As aprovadas são conservadas enquanto forem necessárias.`
              : 'Conservamos as sugestões e candidaturas até a equipa as eliminar ou até pedir a sua eliminação.'}
          </p>

          <h2>Os seus direitos</h2>
          <p>
            Pode pedir acesso, correção ou eliminação dos seus dados, opor-se ao tratamento ou retirar o consentimento
            a qualquer momento, escrevendo para o contacto acima. Se achar que os seus direitos não foram respeitados,
            pode apresentar queixa à Agência de Protecção de Dados de Angola.
          </p>

          <h2>Segurança</h2>
          <p>
            Os dados são guardados em servidores com acesso restrito à equipa, transmitidos sempre por ligação cifrada
            (HTTPS) e protegidos por controlo de acessos por perfil.
          </p>
        </div>
      </div>
    </>
  )
}
