import { Wifi, Check, TicketCheck, LocateFixed } from "lucide-react";
import Image from "next/image";
import { site } from "@/config/site";

export function Demo({ copy }: { copy: readonly string[] }) {
  const [
    description,
    login,
    user,
    password,
    connected,
    choose,
    plan,
    quantity,
    pay,
    ready,
    available,
    nearby,
    sample,
    you,
    active,
  ] = copy;
  return (
    <div className="stage reveal" role="group" aria-label={description}>
      <div className="phone">
        <Image src={site.screen} width={390} height={844} alt="" />
        <div className="sequence" aria-hidden="true">
          <div className="access-demo">
            <span className="tap" />
            <div className="signin">
              <div>
                <strong>{login}</strong>
                {user}
                <span>
                  <b>amina</b>
                </span>
                {password}
                <span>
                  <b>••••••••</b>
                </span>
                <div>{login} →</div>
              </div>
            </div>
            <div className="online">
              <Image src={site.logo} width={46} height={54} alt="" />
              <div>
                <Wifi size={44} />
              </div>
              <strong>{connected}</strong>
              <span>
                <Check size={17} /> Haleems Wi-Fi
              </span>
            </div>
          </div>
          <div className="purchase-demo">
            <span className="tap" />
            <div className="signin">
              <div>
                <strong>{choose}</strong>
                <span className="plan-choice">
                  <Wifi size={20} />
                  {plan}
                  <Check size={18} />
                </span>
                <span className="quantity">
                  {quantity}
                  <em>−　1　+</em>
                </span>
                <div>{pay} →</div>
              </div>
            </div>
            <div className="online">
              <Image src={site.logo} width={46} height={54} alt="" />
              <div>
                <TicketCheck size={44} />
              </div>
              <strong>{ready}</strong>
              <span>
                <Check size={17} />
                {available}
              </span>
            </div>
          </div>
          <div className="map-demo">
            <span className="tap" />
            <div className="mini-map">
              <strong>{nearby}</strong>
              <small>Kano · {sample}</small>
              <div className="mini-viewport">
                <div className="mini-streets">
                  <svg viewBox="0 0 240 185" width="100%" height="100%" preserveAspectRatio="none">
                    <path fill="#b8e7d0" d="M0 110L46 87 71 150 0 180ZM164 0H240V39L193 65Z" />
                    <path
                      stroke="white"
                      strokeWidth="7"
                      fill="none"
                      d="M-5 135L152 64 250 122M105 -10L151 64 70 190M-3 65L70 27 165 190M0 180L226 65 250 78"
                    />
                    <path stroke="#ffce85" fill="none" strokeWidth="5" d="M-4 19Q102 90 248 151" />
                    <path
                      className="distance-line"
                      stroke="#194bdd"
                      strokeWidth="3"
                      strokeDasharray="5 3"
                      d="M120 111L63 68"
                    />
                  </svg>
                  <span className="mini-user">{you}</span>
                  <Wifi className="mini-pin" size={24} />
                  <Wifi className="mini-pin far" size={23} />
                </div>
                <LocateFixed className="mini-locate" size={30} />
              </div>
              <div className="mini-results">
                <div>
                  <Wifi size={17} /> Tarauni <b>350 m</b>
                </div>
                <div>
                  <Wifi size={17} /> Farm Centre <b>1.2 km</b>
                </div>
                <span>
                  <Check size={15} />
                  {active}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
