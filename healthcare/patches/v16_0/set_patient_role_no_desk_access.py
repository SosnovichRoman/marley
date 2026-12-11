import frappe


def execute():
	"""Patient is a portal role. Desk access would turn invited patients into System Users."""
	if frappe.db.exists("Role", "Patient"):
		role = frappe.get_doc("Role", "Patient")
		if role.desk_access:
			role.desk_access = 0
			role.save(ignore_permissions=True)
	else:
		frappe.get_doc({"doctype": "Role", "role_name": "Patient", "desk_access": 0}).insert(
			ignore_permissions=True
		)

	# get_home_page caches the resolved page, including the old "portal" target.
	frappe.cache.delete_value("home_page")
