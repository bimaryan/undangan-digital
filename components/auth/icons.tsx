import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash, faEye, faArrowRight } from "@fortawesome/free-solid-svg-icons";

export function IconEye({ off = false }: { off?: boolean }) {
  return <FontAwesomeIcon icon={off ? faEyeSlash : faEye} size="sm" aria-hidden="true" />;
}

export function IconArrow() {
  return <FontAwesomeIcon icon={faArrowRight} size="sm" aria-hidden="true" />;
}
