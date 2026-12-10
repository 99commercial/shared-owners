import toast from 'react-hot-toast';
import { Field } from '../../../components/FormFields';
import SectionForm from './SectionForm';
import ImageGalleryEditor from './ImageGalleryEditor';
import useSectionDraft from './useSectionDraft';
import { toGalleryRows, toGalleryBody } from './formUtils';
import { MAX_GALLERY_IMAGES } from '../../../data/propertyOptions';

export default function GallerySection({ property, onSave, saving, readOnly }) {
  const [images, setImages] = useSectionDraft(property?._id, 'gallery', toGalleryRows(property.gallery?.images));

  const submit = () => {
    if (!images.length) {
      return toast.error('Add at least one image before saving');
    }
    return onSave({ images: toGalleryBody(images) });
  };

  return (
    <SectionForm
      title="Images"
      description={`At least one image is required. The starred image is shown in search results (max ${MAX_GALLERY_IMAGES}).`}
      onSubmit={submit}
      saving={saving}
      readOnly={readOnly}
      saveDisabled={!images.length}
    >
      <Field label="Property images" required floating={false}>
        <ImageGalleryEditor images={images} onChange={setImages} max={MAX_GALLERY_IMAGES} readOnly={readOnly} />
      </Field>
    </SectionForm>
  );
}
